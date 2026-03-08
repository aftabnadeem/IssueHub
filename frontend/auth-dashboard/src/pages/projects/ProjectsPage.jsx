import { useState, useEffect, useCallback } from 'react'
import { Plus, FolderOpen, RefreshCw, Layers } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ProjectCard } from '@/components/projects/ProjectCard'
import { CreateProjectModal } from '@/components/projects/CreateProjectModal'
import { EditProjectModal } from '@/components/projects/EditProjectModal'
import { DeleteProjectModal } from '@/components/projects/DeleteProjectModal'
import { InviteMemberModal } from '@/components/projects/InviteMemberModal'
import { projectsApi } from '@/api/projects'

// Skeleton card
function ProjectSkeleton() {
  return (
    <div className="flex flex-col bg-card rounded-xl border overflow-hidden animate-pulse">
      <div className="h-1 w-full bg-muted" />
      <div className="p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-muted shrink-0" />
          <div className="space-y-2 flex-1">
            <div className="h-4 w-3/4 rounded bg-muted" />
            <div className="h-3 w-1/3 rounded bg-muted" />
          </div>
        </div>
        <div className="h-3 w-1/2 rounded bg-muted" />
      </div>
    </div>
  )
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  // Modal states
  const [createOpen, setCreateOpen] = useState(false)
  const [editTarget, setEditTarget] = useState(null)   // project obj
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [inviteTarget, setInviteTarget] = useState(null)

  const fetchProjects = useCallback(async () => {
    setIsLoading(true)
    setError('')
    try {
      const data = await projectsApi.list()
      setProjects(data)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load projects')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => { fetchProjects() }, [fetchProjects])

  // Optimistic handlers -------------------------------------------------------

  const handleCreated = (newProject) => {
    setProjects((prev) => [{ ...newProject, owner: true }, ...prev])
  }

  const handleUpdated = (updated) => {
    setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
  }

  const handleDeleted = (id) => {
    
    setProjects((prev) => prev.filter((p) => p.id !== id))
  }

  // Split lists
  const myProjects = projects.filter((p) => p.owner)
  const memberProjects = projects.filter((p) => !p.owner)

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Projects</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isLoading
              ? 'Loading…'
              : `${projects.length} project${projects.length !== 1 ? 's' : ''} total`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={fetchProjects} disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            New Project
          </Button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive flex items-center gap-2">
          {error}
          <button onClick={fetchProjects} className="ml-auto underline text-xs">Retry</button>
        </div>
      )}

      {/* Loading skeletons */}
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <ProjectSkeleton key={i} />)}
        </div>
      )}

      {/* Content */}
      {!isLoading && !error && (
        <>
          {projects.length === 0 ? (
            /* Empty state */
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 mb-4">
                <FolderOpen className="h-8 w-8 text-primary" />
              </div>
              <h2 className="font-display text-xl font-semibold text-foreground mb-2">
                No projects yet
              </h2>
              <p className="text-muted-foreground text-sm max-w-xs mb-6">
                Create your first project to start tracking issues and collaborating with your team.
              </p>
              <Button onClick={() => setCreateOpen(true)}>
                <Plus className="h-4 w-4" />
                Create Project
              </Button>
            </div>
          ) : (
            <div className="space-y-8">
              {/* My projects */}
              {myProjects.length > 0 && (
                <section>
                  <div className="flex items-center gap-2 mb-4">
                    <Layers className="h-4 w-4 text-muted-foreground" />
                    <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                      My Projects
                    </h2>
                    <span className="ml-auto text-xs text-muted-foreground">{myProjects.length}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {myProjects.map((project) => (
                      <ProjectCard
                        key={project.id}
                        project={project}
                        onEdit={setEditTarget}
                        onDelete={setDeleteTarget}
                        onInvite={setInviteTarget}
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* Member of */}
              {memberProjects.length > 0 && (
                <section>
                  <div className="flex items-center gap-2 mb-4">
                    <Layers className="h-4 w-4 text-muted-foreground" />
                    <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                      Member Of
                    </h2>
                    <span className="ml-auto text-xs text-muted-foreground">{memberProjects.length}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {memberProjects.map((project) => (
                      <ProjectCard
                        key={project.id}
                        project={project}
                        onEdit={setEditTarget}
                        onDelete={setDeleteTarget}
                        onInvite={setInviteTarget}
                      />
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </>
      )}

      {/* Modals */}
      <CreateProjectModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={handleCreated}
      />

      <EditProjectModal
        open={!!editTarget}
        onClose={() => setEditTarget(null)}
        project={editTarget}
        onUpdated={handleUpdated}
      />

      <DeleteProjectModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        project={deleteTarget}
        onDeleted={handleDeleted}
      />

      <InviteMemberModal
        open={!!inviteTarget}
        onClose={() => setInviteTarget(null)}
        project={inviteTarget}
      />
    </div>
  )
}
