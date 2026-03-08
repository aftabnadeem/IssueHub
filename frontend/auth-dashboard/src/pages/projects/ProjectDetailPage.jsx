import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft, UserPlus, Pencil, Trash2,
  Plus, RefreshCw, LayoutGrid, List, Bug,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { EditProjectModal } from '@/components/projects/EditProjectModal'
import { DeleteProjectModal } from '@/components/projects/DeleteProjectModal'
import { InviteMemberModal } from '@/components/projects/InviteMemberModal'
import { CreateIssueModal } from '@/components/issues/CreateIssueModal'
import { EditIssueModal } from '@/components/issues/EditIssueModal'
import { DeleteIssueModal } from '@/components/issues/DeleteIssueModal'
import { KanbanBoard } from '@/components/issues/KanbanBoard'
import { ListView } from '@/components/issues/ListView'
import { projectsApi } from '@/api/projects'
import { issuesApi } from '@/api/issues'
import { cn } from '@/lib/utils'

const VIEW_KEY = 'project_view_pref'

export default function ProjectDetailPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()

  const [project, setProject] = useState(null)
  const [issues, setIssues] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [view, setView] = useState(() => localStorage.getItem(VIEW_KEY) ?? 'board')

  const [editProjectOpen, setEditProjectOpen] = useState(false)
  const [deleteProjectOpen, setDeleteProjectOpen] = useState(false)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [createIssueOpen, setCreateIssueOpen] = useState(false)
  const [editIssue, setEditIssue] = useState(null)
  const [deleteIssue, setDeleteIssue] = useState(null)

  const switchView = (v) => { setView(v); localStorage.setItem(VIEW_KEY, v) }

  const load = useCallback(async () => {
    setIsLoading(true)
    setError('')
    try {
      const [list, issueList] = await Promise.all([
        projectsApi.list(),
        issuesApi.list(projectId),
      ])
      const found = list.find((p) => p.id === projectId)
      if (!found) throw new Error('Project not found')
      setProject(found)
      setIssues(issueList)
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load')
    } finally {
      setIsLoading(false)
    }
  }, [projectId])

  useEffect(() => { load() }, [load])

  const handleIssueCreated = (issue) => setIssues((prev) => [issue, ...prev])
  const handleIssueUpdated = (updated) =>
    setIssues((prev) => prev.map((i) => (i.id === updated.id ? updated : i)))
  const handleIssueDeleted = (id) =>
    setIssues((prev) => prev.filter((i) => i.id !== id))

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-5">
        <div className="h-5 w-32 bg-muted rounded" />
        <div className="flex items-center justify-between">
          <div className="h-8 w-52 bg-muted rounded" />
          <div className="h-9 w-40 bg-muted rounded-lg" />
        </div>
        <div className="flex gap-4 overflow-hidden">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="min-w-[270px] h-64 bg-card rounded-xl border" />
          ))}
        </div>
      </div>
    )
  }

  if (error || !project) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="text-muted-foreground mb-4">{error || 'Project not found'}</p>
        <Button variant="outline" onClick={() => navigate('/dashboard/projects')}>
          <ArrowLeft className="h-4 w-4" /> Back to Projects
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5 animate-fade-in">
      <Link
        to="/dashboard/projects"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All Projects
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <h1 className="font-display text-2xl font-bold text-foreground truncate">{project.name}</h1>
          {project.owner
            ? <Badge variant="secondary" className="shrink-0">Owner</Badge>
            : <Badge variant="outline" className="shrink-0">Member</Badge>}
          <span className="text-sm text-muted-foreground shrink-0">{issues.length} issues</span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Board / List toggle */}
          <div className="flex items-center rounded-lg border bg-muted p-0.5 gap-0.5">
            <button
              onClick={() => switchView('board')}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all',
                view === 'board' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Board
            </button>
            <button
              onClick={() => switchView('list')}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all',
                view === 'list' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <List className="h-3.5 w-3.5" /> List
            </button>
          </div>

          <Button variant="outline" size="sm" onClick={load}>
            <RefreshCw className="h-4 w-4" />
            <span className="hidden sm:inline">Refresh</span>
          </Button>

          {project.owner && (
            <>
              <Button variant="outline" size="sm" onClick={() => setInviteOpen(true)}>
                <UserPlus className="h-4 w-4" /><span className="hidden sm:inline">Invite</span>
              </Button>
              <Button variant="outline" size="sm" onClick={() => setEditProjectOpen(true)}>
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                variant="outline" size="sm"
                className="text-destructive hover:text-destructive border-destructive/30"
                onClick={() => setDeleteProjectOpen(true)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </>
          )}

          <Button size="sm" onClick={() => setCreateIssueOpen(true)}>
            <Plus className="h-4 w-4" /> New Issue
          </Button>
        </div>
      </div>

      {/* Views */}
      {issues.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center border rounded-xl bg-card">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 mb-4">
            <Bug className="h-7 w-7 text-primary" />
          </div>
          <h2 className="font-display text-lg font-semibold text-foreground mb-2">No issues yet</h2>
          <p className="text-muted-foreground text-sm max-w-xs mb-6">
            Create your first issue to start tracking work in this project.
          </p>
          <Button onClick={() => setCreateIssueOpen(true)}>
            <Plus className="h-4 w-4" /> Create Issue
          </Button>
        </div>
      ) : view === 'board' ? (
        <KanbanBoard
          issues={issues}
          projectId={projectId}
          onEdit={setEditIssue}
          onDelete={setDeleteIssue}
          onAddIssue={() => setCreateIssueOpen(true)}
          onIssueUpdated={handleIssueUpdated}
        />
      ) : (
        <div className="bg-card rounded-xl border overflow-hidden">
          <ListView
            issues={issues}
            projectId={projectId}
            onEdit={setEditIssue}
            onDelete={setDeleteIssue}
          />
        </div>
      )}

      {/* Modals */}
      <CreateIssueModal open={createIssueOpen} onClose={() => setCreateIssueOpen(false)} projectId={projectId} onCreated={handleIssueCreated} />
      <EditIssueModal open={!!editIssue} onClose={() => setEditIssue(null)} projectId={projectId} issue={editIssue} onUpdated={handleIssueUpdated} />
      <DeleteIssueModal open={!!deleteIssue} onClose={() => setDeleteIssue(null)} projectId={projectId} issue={deleteIssue} onDeleted={handleIssueDeleted} />
      <EditProjectModal open={editProjectOpen} onClose={() => setEditProjectOpen(false)} project={project} onUpdated={setProject} />
      <DeleteProjectModal open={deleteProjectOpen} onClose={() => setDeleteProjectOpen(false)} project={project} onDeleted={() => navigate('/dashboard/projects')} />
      <InviteMemberModal open={inviteOpen} onClose={() => setInviteOpen(false)} project={project} />
    </div>
  )
}
