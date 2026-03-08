import { useState } from 'react'
import { IssueRow } from './IssueCard'
import { STATUS_META, STATUSES } from '@/api/issues'
import { cn } from '@/lib/utils'
import { Bug } from 'lucide-react'

export function ListView({ issues: initialIssues, projectId, onEdit, onDelete }) {
  const [issues, setIssues] = useState(initialIssues)
  const [activeTab, setActiveTab] = useState('ALL')

  // Keep in sync when parent re-fetches
  if (initialIssues !== issues && initialIssues.length !== issues.length) {
    setIssues(initialIssues)
  }

  const handleStatusChange = (updated) => {
    setIssues((prev) => prev.map((i) => (i.id === updated.id ? updated : i)))
  }

  const tabs = ['ALL', ...STATUSES]

  const filtered = activeTab === 'ALL'
    ? issues
    : issues.filter((i) => i.status === activeTab)

  return (
    <div>
      {/* Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto border-b px-2">
        {tabs.map((tab) => {
          const count = tab === 'ALL'
            ? issues.length
            : issues.filter((i) => i.status === tab).length
          const meta = STATUS_META[tab]
          const isActive = activeTab === tab
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                'flex items-center gap-2 px-3 py-3 text-sm font-medium whitespace-nowrap border-b-2 -mb-px transition-colors shrink-0',
                isActive
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
              )}
            >
              {meta && <span className={cn('h-2 w-2 rounded-full', meta.dot)} />}
              {tab === 'ALL' ? 'All' : meta?.label}
              <span className={cn(
                'rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums',
                isActive ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
              )}>
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Rows */}
      <div className="p-2 space-y-0.5">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Bug className="h-8 w-8 text-muted-foreground/40 mb-3" />
            <p className="text-sm text-muted-foreground">
              {activeTab === 'ALL' ? 'No issues yet' : `No ${STATUS_META[activeTab]?.label} issues`}
            </p>
          </div>
        ) : (
          filtered.map((issue) => (
            <IssueRow
              key={issue.id}
              issue={issue}
              projectId={projectId}
              onEdit={onEdit}
              onDelete={onDelete}
              onStatusChange={handleStatusChange}
            />
          ))
        )}
      </div>
    </div>
  )
}