import { useState, useRef } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  pointerWithin,
  rectIntersection,
} from '@dnd-kit/core'
import { useDroppable, useDraggable } from '@dnd-kit/core'
import { Plus } from 'lucide-react'
import { IssueCard } from './IssueCard'
import { STATUS_META, STATUSES, issuesApi } from '@/api/issues'
import { cn } from '@/lib/utils'

const COLUMN_STYLES = {
  TODO:           { border: 'border-slate-200',  bg: 'bg-slate-50/80',   over: 'bg-slate-100/80'   },
  IN_PROGRESS:    { border: 'border-blue-200',   bg: 'bg-blue-50/60',    over: 'bg-blue-100/60'    },
  READY_FOR_TEST: { border: 'border-amber-200',  bg: 'bg-amber-50/60',   over: 'bg-amber-100/60'   },
  DONE:           { border: 'border-emerald-200',bg: 'bg-emerald-50/60', over: 'bg-emerald-100/60' },
}

const COLUMN_HEADER_STYLES = {
  TODO:           'text-slate-600 bg-slate-100',
  IN_PROGRESS:    'text-blue-700 bg-blue-100',
  READY_FOR_TEST: 'text-amber-700 bg-amber-100',
  DONE:           'text-emerald-700 bg-emerald-100',
}

// ── Draggable card wrapper ──────────────────────────────────────────────────
function DraggableCard({ issue, projectId, onEdit, onDelete }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: issue.id,
    data: { issue, type: 'card' },
  })

  return (
    <div
      ref={setNodeRef}
      style={{ opacity: isDragging ? 0.35 : 1 }}
      className="transition-opacity duration-150"
    >
      <IssueCard
        issue={issue}
        projectId={projectId}
        onEdit={onEdit}
        onDelete={onDelete}
        dragHandleProps={{ ...attributes, ...listeners }}
      />
    </div>
  )
}

// ── Droppable column ────────────────────────────────────────────────────────
function KanbanColumn({ status, issues, projectId, onEdit, onDelete, onAddIssue, activeId }) {
  const meta = STATUS_META[status]
  const styles = COLUMN_STYLES[status]

  const { setNodeRef, isOver } = useDroppable({
    id: status,           // ← column id IS the status string
    data: { type: 'column', status },
  })

  // Is the currently dragged card already in this column?
  const activeIsHere = issues.some((i) => i.id === activeId)

  return (
    <div
      className={cn(
        'flex flex-col rounded-xl border-2 min-w-[270px] w-[270px] shrink-0 transition-colors duration-150',
        styles.border,
        isOver && !activeIsHere ? styles.over : styles.bg,
        isOver && !activeIsHere && 'border-primary/40 shadow-md'
      )}
      style={{ maxHeight: 'calc(100vh - 13rem)' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 shrink-0">
        <div className="flex items-center gap-2">
          <span className={cn(
            'flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold',
            COLUMN_HEADER_STYLES[status]
          )}>
            <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot)} />
            {meta.label}
          </span>
          <span className="text-xs text-muted-foreground font-medium tabular-nums">
            {issues.length}
          </span>
        </div>
        <button
          onClick={onAddIssue}
          className="h-6 w-6 flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-white/80 transition-colors"
          title="Add issue"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Drop zone + cards */}
      <div
        ref={setNodeRef}
        className="flex-1 overflow-y-auto px-3 pb-3 space-y-2.5"
        style={{ minHeight: 80 }}
      >
        {issues.map((issue) => (
          <DraggableCard
            key={issue.id}
            issue={issue}
            projectId={projectId}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}

        {issues.length === 0 && (
          <div className={cn(
            'flex items-center justify-center h-20 rounded-lg border-2 border-dashed text-xs text-muted-foreground transition-colors',
            isOver ? 'border-primary/50 text-primary' : 'border-muted-foreground/20'
          )}>
            {isOver ? '↓ Drop here' : 'No issues'}
          </div>
        )}
      </div>
    </div>
  )
}

// ── Custom collision: prefer column hits, fall back to card hits ───────────
function customCollision(args) {
  // First try to find a column collision
  const columnCollisions = pointerWithin({
    ...args,
    droppableContainers: args.droppableContainers.filter(
      (c) => STATUSES.includes(c.id)
    ),
  })
  if (columnCollisions.length > 0) return columnCollisions

  // Fall back to rect intersection for cards
  return rectIntersection(args)
}

// ── Board root ───────────────────────────────────────────────────────────────
export function KanbanBoard({ issues, projectId, onEdit, onDelete, onAddIssue, onIssueUpdated }) {
  const [activeIssue, setActiveIssue] = useState(null)
  // Keep a stable grouped ref so findStatus works in handlers
  const issuesRef = useRef(issues)
  issuesRef.current = issues

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor,   { activationConstraint: { delay: 200, tolerance: 8 } })
  )

  const findStatus = (issueId) => {
    for (const s of STATUSES) {
      if (issuesRef.current.filter((i) => i.status === s).find((i) => i.id === issueId)) return s
    }
    return null
  }

  const handleDragStart = ({ active }) => {
    const issue = issuesRef.current.find((i) => i.id === active.id)
    if (issue) setActiveIssue(issue)
  }

  const handleDragEnd = async ({ active, over }) => {
    setActiveIssue(null)
    if (!over) return

    const sourceStatus = findStatus(active.id)

    // over.id is either a status string (column) or an issue id (card on top of)
    const targetStatus = STATUSES.includes(over.id)
      ? over.id
      : over.data?.current?.issue?.status ?? null

    if (!sourceStatus || !targetStatus || sourceStatus === targetStatus) return

    const original = issuesRef.current.find((i) => i.id === active.id)
    if (!original) return

    // Optimistic update
    onIssueUpdated({ ...original, status: targetStatus })

    try {
      await issuesApi.update(projectId, active.id, { status: targetStatus })
    } catch {
      onIssueUpdated(original) // revert
    }
  }

  const handleDragCancel = () => setActiveIssue(null)

  // Group
  const grouped = STATUSES.reduce((acc, s) => {
    acc[s] = issues.filter((i) => i.status === s)
    return acc
  }, {})

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={customCollision}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className="flex gap-4 overflow-x-auto pb-4 -mx-1 px-1">
        {STATUSES.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            issues={grouped[status]}
            projectId={projectId}
            onEdit={onEdit}
            onDelete={onDelete}
            onAddIssue={onAddIssue}
            activeId={activeIssue?.id}
          />
        ))}
      </div>

      {/* Ghost card that follows the cursor */}
      <DragOverlay dropAnimation={{ duration: 180, easing: 'cubic-bezier(0.18,0.67,0.6,1.22)' }}>
        {activeIssue && (
          <div className="rotate-2 scale-105 shadow-2xl">
            <IssueCard
              issue={activeIssue}
              projectId={projectId}
              onEdit={() => {}}
              onDelete={() => {}}
              isDragging
            />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}