import { useState, useEffect, useCallback, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeft, Paperclip, Trash2, Pencil, Loader2,
  Send, X, Image as ImageIcon, Video, FileText,
  CheckCircle2, Clock, User, Bug,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { commentsApi } from '@/api/comments'
import { issuesApi, STATUS_META, PRIORITY_META } from '@/api/issues'
import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/lib/utils'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8080'
const MAX_FILES = 5
const MAX_MB    = 50

function timeAgo(dateStr) {
  if (!dateStr) return ''
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

function fileTypeIcon(fileType) {
  if (fileType === 'IMAGE') return <ImageIcon className="h-4 w-4 text-blue-500" />
  if (fileType === 'VIDEO') return <Video className="h-4 w-4 text-violet-500" />
  return <FileText className="h-4 w-4 text-slate-500" />
}

/* ── Attachment preview grid ─────────────────────────────────────────────── */
function AttachmentGrid({ attachments, onDelete, canDelete }) {
  if (!attachments?.length) return null
  return (
    <div className="flex flex-wrap gap-2 mt-2">
      {attachments.map((att) => {
        const url = att.fileUrl.startsWith('http') ? att.fileUrl : `${BASE_URL}${att.fileUrl}`
        return (
          <div key={att.id} className="relative group/att">
            {att.fileType === 'IMAGE' ? (
              <a href={url} target="_blank" rel="noopener noreferrer">
                <img src={url} alt="attachment"
                  className="h-20 w-20 rounded-lg object-cover border hover:opacity-90 transition-opacity" />
              </a>
            ) : att.fileType === 'VIDEO' ? (
              <video src={url} controls
                className="h-20 w-28 rounded-lg object-cover border" />
            ) : (
              <a href={url} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-xs hover:bg-muted transition-colors">
                {fileTypeIcon(att.fileType)}
                <span className="max-w-[100px] truncate">{att.fileUrl.split('/').pop()}</span>
              </a>
            )}
            {canDelete && (
              <button onClick={() => onDelete(att.id)}
                className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-destructive text-white flex items-center justify-center opacity-0 group-hover/att:opacity-100 transition-opacity shadow-sm">
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        )
      })}
    </div>
  )
}

/* ── File chip in compose ────────────────────────────────────────────────── */
function FileChip({ file, onRemove }) {
  const isImage = file.type.startsWith('image/')
  const isVideo = file.type.startsWith('video/')
  return (
    <div className="flex items-center gap-1.5 rounded-lg border bg-muted/40 pl-2 pr-1 py-1 text-xs">
      {isImage ? <ImageIcon className="h-3.5 w-3.5 text-blue-500 shrink-0" />
        : isVideo ? <Video className="h-3.5 w-3.5 text-violet-500 shrink-0" />
        : <FileText className="h-3.5 w-3.5 text-slate-500 shrink-0" />}
      <span className="max-w-[100px] truncate font-medium">{file.name}</span>
      <button type="button" onClick={onRemove}
        className="ml-0.5 text-muted-foreground hover:text-destructive transition-colors">
        <X className="h-3 w-3" />
      </button>
    </div>
  )
}

/* ── Single comment ──────────────────────────────────────────────────────── */
function CommentItem({ comment, issueId, currentUser, onUpdated, onDeleted }) {
  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText]   = useState(comment.content)
  const [editFiles, setEditFiles] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError]         = useState('')
  const fileRef = useRef()

  const isOwn = comment.createdBy === currentUser?.email ||
                comment.createdBy === currentUser?.name

  const handleUpdate = async () => {
    if (!editText.trim() && editFiles.length === 0) return
    setIsLoading(true); setError('')
    try {
      const updated = await commentsApi.update(issueId, comment.id, { content: editText, files: editFiles })
      onUpdated(updated)
      setIsEditing(false); setEditFiles([])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteAttachment = async (attachmentId) => {
    try {
      await commentsApi.deleteAttachment(issueId, comment.id, attachmentId)
      onUpdated({ ...comment, attachments: comment.attachments.filter((a) => a.id !== attachmentId) })
    } catch {/* silent */}
  }

  const addEditFiles = (incoming) => {
    const merged = [...editFiles]
    for (const f of incoming) {
      if (merged.length >= MAX_FILES) break
      if (f.size / 1024 / 1024 > MAX_MB) continue
      if (!merged.find((x) => x.name === f.name)) merged.push(f)
    }
    setEditFiles(merged)
  }

  const initials = (comment.createdBy ?? 'U').slice(0, 2).toUpperCase()

  return (
    <div className="flex gap-3">
      <Avatar className="h-8 w-8 shrink-0 mt-0.5">
        <AvatarFallback className="text-xs">{initials}</AvatarFallback>
      </Avatar>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-semibold text-foreground">{comment.createdBy}</span>
          <span className="text-xs text-muted-foreground">{timeAgo(comment.createdAt)}</span>
        </div>

        {isEditing ? (
          <div className="space-y-2">
            <Textarea value={editText} onChange={(e) => setEditText(e.target.value)}
              rows={3} className="text-sm" autoFocus />

            <div className="flex flex-wrap gap-2 items-center">
              <button type="button" onClick={() => fileRef.current?.click()}
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground border rounded-lg px-2.5 py-1.5 transition-colors">
                <Paperclip className="h-3.5 w-3.5" /> Add files
              </button>
              <input ref={fileRef} type="file" multiple className="hidden" accept="image/*,video/*"
                onChange={(e) => addEditFiles([...e.target.files])} />
              {editFiles.map((f, i) => (
                <FileChip key={i} file={f}
                  onRemove={() => setEditFiles((p) => p.filter((_, j) => j !== i))} />
              ))}
            </div>

            {error && <p className="text-xs text-destructive">{error}</p>}

            <div className="flex gap-2">
              <Button size="sm" onClick={handleUpdate} disabled={isLoading}>
                {isLoading
                  ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  : <CheckCircle2 className="h-3.5 w-3.5" />}
                Save
              </Button>
              <Button size="sm" variant="outline"
                onClick={() => { setIsEditing(false); setEditText(comment.content); setEditFiles([]) }}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <>
            <p className="text-sm text-foreground whitespace-pre-wrap break-words">{comment.content}</p>
            <AttachmentGrid
              attachments={comment.attachments}
              onDelete={handleDeleteAttachment}
              canDelete={isOwn}
            />
          </>
        )}

        {isOwn && !isEditing && (
          <div className="flex gap-3 mt-1.5">
            <button onClick={() => setIsEditing(true)}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
              <Pencil className="h-3 w-3" /> Edit
            </button>
            <button onClick={() => onDeleted(comment.id)}
              className="text-xs text-muted-foreground hover:text-destructive transition-colors flex items-center gap-1">
              <Trash2 className="h-3 w-3" /> Delete
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

/* ── Compose box ─────────────────────────────────────────────────────────── */
function CommentCompose({ issueId, onCreated }) {
  const [text, setText]           = useState('')
  const [files, setFiles]         = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError]         = useState('')
  const fileRef = useRef()

  const addFiles = (incoming) => {
    const merged = [...files]
    for (const f of incoming) {
      if (merged.length >= MAX_FILES) break
      if (f.size / 1024 / 1024 > MAX_MB) continue
      if (!merged.find((x) => x.name === f.name)) merged.push(f)
    }
    setFiles(merged)
  }

  const handleSubmit = async () => {
    if (!text.trim() && files.length === 0) return
    setIsLoading(true); setError('')
    try {
      const comment = await commentsApi.create(issueId, { content: text, files })
      onCreated(comment)
      setText(''); setFiles([])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post comment')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-2">
      <Textarea value={text} onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleSubmit() }}
        placeholder="Write a comment… (Ctrl+Enter to send)"
        rows={3} className="resize-none text-sm" />

      {error && (
        <Alert variant="destructive" className="py-2">
          <AlertDescription className="text-xs">{error}</AlertDescription>
        </Alert>
      )}

      {files.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {files.map((f, i) => (
            <FileChip key={i} file={f}
              onRemove={() => setFiles((p) => p.filter((_, j) => j !== i))} />
          ))}
        </div>
      )}

      <div className="flex items-center justify-between">
        <button type="button" onClick={() => fileRef.current?.click()}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground border rounded-lg px-3 py-1.5 transition-colors">
          <Paperclip className="h-3.5 w-3.5" /> Attach image / video
        </button>
        <input ref={fileRef} type="file" multiple className="hidden" accept="image/*,video/*"
          onChange={(e) => addFiles([...e.target.files])} />

        <Button size="sm" onClick={handleSubmit}
          disabled={isLoading || (!text.trim() && files.length === 0)}>
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          Comment
        </Button>
      </div>
    </div>
  )
}

/* ── Page ────────────────────────────────────────────────────────────────── */
export default function IssueDetailPage() {
  const { projectId, issueId } = useParams()
  const { user } = useAuth()

  const [issue, setIssue]         = useState(null)
  const [comments, setComments]   = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError]         = useState('')

  const load = useCallback(async () => {
    setIsLoading(true); setError('')
    try {
      const [issueList, commentList] = await Promise.all([
        issuesApi.list(projectId),
        commentsApi.list(issueId),
      ])
      const found = issueList.find((i) => i.id === issueId)
      if (!found) throw new Error('Issue not found')
      setIssue(found)
      setComments(commentList)
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load')
    } finally {
      setIsLoading(false)
    }
  }, [projectId, issueId])

  useEffect(() => { load() }, [load])

  const handleCommentDeleted = async (id) => {
    try {
      await commentsApi.delete(issueId, id)
      setComments((prev) => prev.filter((x) => x.id !== id))
    } catch {/* silent */}
  }

  if (isLoading) return (
    <div className="animate-pulse space-y-4 max-w-3xl">
      <div className="h-5 w-32 bg-muted rounded" />
      <div className="h-8 w-2/3 bg-muted rounded" />
      <div className="h-32 bg-card rounded-xl border" />
      <div className="h-48 bg-card rounded-xl border" />
    </div>
  )

  if (error || !issue) return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <Bug className="h-10 w-10 text-muted-foreground/40 mb-3" />
      <p className="text-muted-foreground mb-4">{error || 'Issue not found'}</p>
      <Link to={`/dashboard/projects/${projectId}`}>
        <Button variant="outline"><ArrowLeft className="h-4 w-4" /> Back</Button>
      </Link>
    </div>
  )

  const status   = STATUS_META[issue.status]    ?? STATUS_META.TODO
  const priority = PRIORITY_META[issue.priority] ?? PRIORITY_META.MEDIUM

  return (
    <div className="max-w-3xl space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <Link to={`/dashboard/projects/${projectId}`}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Project
      </Link>

      {/* Issue card */}
      <div className="bg-card rounded-xl border p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <h1 className="font-display text-xl font-bold text-foreground leading-snug">
            {issue.title}
          </h1>
          <Badge variant="secondary" className={cn('gap-1 border-0 shrink-0', status.color)}>
            <span className={cn('h-1.5 w-1.5 rounded-full', status.dot)} />
            {status.label}
          </Badge>
        </div>

        {/* Meta */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><User className="h-3.5 w-3.5" />{issue.createdBy}</span>
          <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{timeAgo(issue.createdAt)}</span>
          <span className={cn('flex items-center gap-1 font-medium', priority.color)}>
            {priority.icon} {priority.label}
          </span>
          {issue.assignedTo && (
            <span className="flex items-center gap-1">
              Assigned to <strong className="text-foreground ml-1">{issue.assignedTo}</strong>
            </span>
          )}
        </div>

        {/* Description */}
        {issue.description && (
          <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed border-t pt-4">
            {issue.description}
          </p>
        )}

        {/* Issue attachments */}
        {issue.attachments?.length > 0 && (
          <div className="border-t pt-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Paperclip className="h-3.5 w-3.5" /> Attachments ({issue.attachments.length})
            </p>
            <AttachmentGrid attachments={issue.attachments} canDelete={false} />
          </div>
        )}
      </div>

      {/* Comments */}
      <div className="space-y-4">
        <h2 className="font-display font-semibold text-foreground flex items-center gap-2">
          Comments
          <span className="text-sm font-normal text-muted-foreground">({comments.length})</span>
        </h2>

        {comments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center bg-card rounded-xl border">
            <p className="text-sm text-muted-foreground">No comments yet. Be the first!</p>
          </div>
        ) : (
          <div className="bg-card rounded-xl border divide-y">
            {comments.map((comment) => (
              <div key={comment.id} className="p-4">
                <CommentItem
                  comment={comment}
                  issueId={issueId}
                  currentUser={user}
                  onUpdated={(c) => setComments((prev) => prev.map((x) => (x.id === c.id ? c : x)))}
                  onDeleted={handleCommentDeleted}
                />
              </div>
            ))}
          </div>
        )}

        {/* Compose */}
        <div className="bg-card rounded-xl border p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Add a comment
          </p>
          <CommentCompose issueId={issueId} onCreated={(c) => setComments((prev) => [...prev, c])} />
        </div>
      </div>
    </div>
  )
}
