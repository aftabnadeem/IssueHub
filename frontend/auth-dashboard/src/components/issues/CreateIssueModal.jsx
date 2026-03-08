import { useState, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { Loader2, Bug, Paperclip, X, Image, FileText } from 'lucide-react'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
  DialogDescription, DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { issuesApi, PRIORITY_META } from '@/api/issues'

const MAX_FILES = 5
const MAX_MB = 10
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH']

function FileChip({ file, onRemove }) {
  const isImage = file.type.startsWith('image/')
  const sizeMB = (file.size / 1024 / 1024).toFixed(1)
  return (
    <div className="flex items-center gap-2 rounded-lg border bg-muted/40 px-3 py-1.5 text-xs">
      {isImage
        ? <Image className="h-3.5 w-3.5 text-blue-500 shrink-0" />
        : <FileText className="h-3.5 w-3.5 text-slate-500 shrink-0" />}
      <span className="truncate max-w-[120px] font-medium">{file.name}</span>
      <span className="text-muted-foreground shrink-0">{sizeMB}MB</span>
      <button
        type="button"
        onClick={onRemove}
        className="ml-1 text-muted-foreground hover:text-destructive transition-colors"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  )
}

export function CreateIssueModal({ open, onClose, projectId, onCreated }) {
  const [files, setFiles] = useState([])
  const [serverError, setServerError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const fileRef = useRef()

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: { priority: 'MEDIUM' },
  })

  const addFiles = (incoming) => {
    const merged = [...files]
    for (const f of incoming) {
      if (merged.length >= MAX_FILES) break
      if (f.size / 1024 / 1024 > MAX_MB) continue
      if (!merged.find((x) => x.name === f.name)) merged.push(f)
    }
    setFiles(merged)
  }

  const removeFile = (idx) => setFiles((prev) => prev.filter((_, i) => i !== idx))

  const onDrop = (e) => {
    e.preventDefault()
    addFiles([...e.dataTransfer.files])
  }

  const onSubmit = async (data) => {
    setServerError('')
    setIsLoading(true)
    try {
      const issue = await issuesApi.create(projectId, {
        title: data.title,
        description: data.description,
        priority: data.priority,
        files,
      })
      reset()
      setFiles([])
      onCreated(issue)
      onClose()
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to create issue')
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    reset()
    setFiles([])
    setServerError('')
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <Bug className="h-4 w-4 text-primary" />
            </div>
            <DialogTitle>New Issue</DialogTitle>
          </div>
          <DialogDescription>
            Describe the issue. You can attach images or files.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="px-6 pb-2 space-y-4">
            {serverError && (
              <Alert variant="destructive">
                <AlertDescription>{serverError}</AlertDescription>
              </Alert>
            )}

            {/* Title */}
            <div className="space-y-1.5">
              <Label htmlFor="issue-title">Title <span className="text-destructive">*</span></Label>
              <Input
                id="issue-title"
                placeholder="Short, descriptive title"
                autoFocus
                {...register('title', {
                  required: 'Title is required',
                  minLength: { value: 3, message: 'At least 3 characters' },
                })}
              />
              {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <Label htmlFor="issue-desc">Description</Label>
              <Textarea
                id="issue-desc"
                placeholder="Steps to reproduce, expected behavior, notes…"
                rows={3}
                {...register('description')}
              />
            </div>

            {/* Priority */}
            <div className="space-y-1.5">
              <Label htmlFor="issue-priority">Priority</Label>
              <Select id="issue-priority" {...register('priority')}>
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {PRIORITY_META[p].icon}  {PRIORITY_META[p].label}
                  </option>
                ))}
              </Select>
            </div>

            {/* File drop zone */}
            <div className="space-y-2">
              <Label>
                Attachments{' '}
                <span className="text-muted-foreground font-normal">
                  (max {MAX_FILES} files, {MAX_MB}MB each)
                </span>
              </Label>
              <div
                onDrop={onDrop}
                onDragOver={(e) => e.preventDefault()}
                onClick={() => fileRef.current?.click()}
                className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-input hover:border-primary/50 bg-muted/20 hover:bg-primary/5 transition-colors cursor-pointer py-5 px-4 text-center"
              >
                <Paperclip className="h-5 w-5 text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">
                  <span className="font-medium text-primary">Click to upload</span> or drag & drop
                </p>
                <p className="text-xs text-muted-foreground mt-1">PNG, JPG, PDF, ZIP…</p>
                <input
                  ref={fileRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(e) => addFiles([...e.target.files])}
                />
              </div>

              {files.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {files.map((f, i) => (
                    <FileChip key={i} file={f} onRemove={() => removeFile(i)} />
                  ))}
                </div>
              )}
            </div>
          </div>

          <DialogFooter className="mt-2">
            <Button type="button" variant="outline" onClick={handleClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading
                ? <><Loader2 className="h-4 w-4 animate-spin" />Creating…</>
                : 'Create Issue'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}