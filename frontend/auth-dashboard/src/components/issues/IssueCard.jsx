import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  MoreHorizontal, Pencil, Trash2, Paperclip,
  User, ArrowRight, MoveRight, Loader2,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuLabel,
  DropdownMenuGroup,
} from '@/components/ui/dropdown-menu'
import { STATUS_META, PRIORITY_META, STATUSES, issuesApi } from '@/api/issues'
import { cn } from '@/lib/utils'

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

/* ── Board Card ──────────────────────────────────────────────────────────── */
export function IssueCard({ issue, projectId, onEdit, onDelete, isDragging = false, dragHandleProps = {} }) {
  const navigate = useNavigate()
  const status = STATUS_META[issue.status] ?? STATUS_META.TODO
  const priority = PRIORITY_META[issue.priority] ?? PRIORITY_META.MEDIUM
  const hasDragHandle = Object.keys(dragHandleProps).length > 0

  return (
    <div
      className={cn(
        'group bg-card rounded-xl border text-sm transition-all duration-150 select-none cursor-pointer',
        isDragging
          ? 'shadow-2xl border-primary/40'
          : 'hover:border-primary/30 hover:shadow-sm',
      )}
      onClick={() => navigate(`/dashboard/projects/${projectId}/issues/${issue.id}`)}
    >
      <div className="p-4 space-y-3">
        <div className="flex items-start gap-2">
          {/* Drag handle — stops propagation so clicking it does NOT navigate */}
          {hasDragHandle && (
            <button
              {...dragHandleProps}
              type="button"
              className="mt-1 shrink-0 cursor-grab active:cursor-grabbing text-muted-foreground/30 hover:text-muted-foreground/70 transition-colors leading-none"
              title="Drag to move"
              onClick={(e) => e.stopPropagation()}
            >
              ⠿
            </button>
          )}

          <span className={cn('mt-0.5 text-base shrink-0', priority.color)} title={priority.label}>
            {priority.icon}
          </span>
          <p className="flex-1 font-medium text-foreground leading-snug line-clamp-2 min-w-0">
            {issue.title}
          </p>

          {/* Three-dot menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => e.stopPropagation()}
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40" onClick={(e) => e.stopPropagation()}>
              <DropdownMenuItem onClick={() => onEdit(issue)} className="gap-2">
                <Pencil className="h-4 w-4 text-amber-500" /> Edit
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => onDelete(issue)}
                className="gap-2 text-destructive focus:text-destructive"
              >
                <Trash2 className="h-4 w-4" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {issue.description && (
          <p className="text-xs text-muted-foreground line-clamp-2 pl-5">
            {issue.description}
          </p>
        )}

        <div className="flex items-center gap-2 flex-wrap pl-5">
          <Badge variant="secondary" className={cn('text-[10px] px-2 py-0 gap-1 border-0', status.color)}>
            <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', status.dot)} />
            {status.label}
          </Badge>

          {issue.attachments?.length > 0 && (
            <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
              <Paperclip className="h-3 w-3" />
              {issue.attachments.length}
            </span>
          )}

          {issue.assignedTo && (
            <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
              <User className="h-3 w-3" />
              {issue.assignedTo}
            </span>
          )}

          <span className="text-[10px] text-muted-foreground ml-auto">
            {timeAgo(issue.createdAt)}
          </span>
        </div>
      </div>
    </div>
  )
}

/* ── List Row ────────────────────────────────────────────────────────────── */
export function IssueRow({ issue, projectId, onEdit, onDelete, onStatusChange }) {
  const navigate = useNavigate()
  const [movingTo, setMovingTo] = useState(null)
  const status = STATUS_META[issue.status] ?? STATUS_META.TODO
  const priority = PRIORITY_META[issue.priority] ?? PRIORITY_META.MEDIUM
  const otherStatuses = STATUSES.filter((s) => s !== issue.status)

  const handleMoveTo = async (e, targetStatus) => {
    e.stopPropagation()
    setMovingTo(targetStatus)
    try {
      await issuesApi.update(projectId, issue.id, { status: targetStatus })
      onStatusChange?.({ ...issue, status: targetStatus })
    } catch {
      // silently fail
    } finally {
      setMovingTo(null)
    }
  }

  return (
    <div
      className="group flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer border border-transparent hover:border-border"
      onClick={() => navigate(`/dashboard/projects/${projectId}/issues/${issue.id}`)}
    >
      <span className={cn('text-sm shrink-0', priority.color)} title={priority.label}>
        {priority.icon}
      </span>

      <p className="flex-1 font-medium text-sm text-foreground truncate min-w-0">
        {issue.title}
      </p>

      {issue.attachments?.length > 0 && (
        <span className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
          <Paperclip className="h-3 w-3" />
          {issue.attachments.length}
        </span>
      )}

      <Badge
        variant="secondary"
        className={cn('text-[10px] px-2 py-0 gap-1 border-0 shrink-0', status.color)}
      >
        <span className={cn('h-1.5 w-1.5 rounded-full', status.dot)} />
        {status.label}
      </Badge>

      <span className="text-xs text-muted-foreground shrink-0 hidden sm:block">
        {issue.createdBy}
      </span>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={(e) => e.stopPropagation()}
          >
            {movingTo
              ? <Loader2 className="h-4 w-4 animate-spin text-primary" />
              : <MoreHorizontal className="h-4 w-4" />}
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-52" onClick={(e) => e.stopPropagation()}>
          <DropdownMenuLabel className="flex items-center gap-1.5">
            <MoveRight className="h-3.5 w-3.5" />
            Move to
          </DropdownMenuLabel>
          <DropdownMenuGroup>
            {otherStatuses.map((s) => {
              const meta = STATUS_META[s]
              const isMoving = movingTo === s
              return (
                <DropdownMenuItem
                  key={s}
                  onClick={(e) => handleMoveTo(e, s)}
                  disabled={!!movingTo}
                  className="gap-2.5 pl-5"
                >
                  {isMoving
                    ? <Loader2 className="h-3.5 w-3.5 animate-spin text-primary shrink-0" />
                    : <span className={cn('h-2 w-2 rounded-full shrink-0', meta.dot)} />}
                  <span className="flex-1">{meta.label}</span>
                  {isMoving && <span className="text-[10px] text-primary font-medium">Moving…</span>}
                </DropdownMenuItem>
              )
            })}
          </DropdownMenuGroup>

          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={() => onEdit(issue)} className="gap-2">
            <Pencil className="h-4 w-4 text-amber-500" /> Edit
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => onDelete(issue)}
            className="gap-2 text-destructive focus:text-destructive"
          >
            <Trash2 className="h-4 w-4" /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
    </div>
  )
}