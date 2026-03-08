import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  FolderKanban, Bug, CheckCircle2,
  CircleDot, ArrowUpRight,
  AlertTriangle, TrendingUp, Plus, Paperclip,
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { projectsApi } from '@/api/projects'
import { issuesApi } from '@/api/issues'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const ACTIVITY = [
  { user: 'Nadeem',  action: 'moved',  target: 'Login page crash',       status: 'IN_PROGRESS',    time: '2m ago'  },
  { user: 'Sara',    action: 'closed', target: 'API rate limit error',    status: 'DONE',           time: '18m ago' },
  { user: 'Arjun',   action: 'opened', target: 'Dark mode flicker',       status: 'TODO',           time: '1h ago'  },
  { user: 'Priya',   action: 'moved',  target: 'Payment gateway timeout', status: 'READY_FOR_TEST', time: '2h ago'  },
  { user: 'Nadeem',  action: 'opened', target: 'File upload size limit',  status: 'TODO',           time: '4h ago'  },
  { user: 'Sara',    action: 'closed', target: 'Profile photo crop bug',  status: 'DONE',           time: '6h ago'  },
]

const STATUS_META = {
  TODO:            { label: 'To Do',          dot: 'bg-slate-400',   badge: 'bg-slate-100 text-slate-700'     },
  IN_PROGRESS:     { label: 'In Progress',    dot: 'bg-blue-500',    badge: 'bg-blue-100 text-blue-700'       },
  READY_FOR_TEST:  { label: 'Ready for Test', dot: 'bg-amber-500',   badge: 'bg-amber-100 text-amber-700'     },
  DONE:            { label: 'Done',           dot: 'bg-emerald-500', badge: 'bg-emerald-100 text-emerald-700' },
}

const PROJECT_COLORS = ['bg-blue-500','bg-violet-500','bg-emerald-500','bg-amber-500','bg-rose-500','bg-indigo-500']

function StatCard({ icon: Icon, label, value, sub, color, to }) {
  const inner = (
    <div className={cn(
      'bg-card rounded-xl border p-5 hover:shadow-md transition-all duration-200 group',
      to && 'cursor-pointer hover:border-primary/30'
    )}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground font-medium">{label}</p>
          <p className="font-display text-3xl font-bold mt-1 text-foreground">{value}</p>
          {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
        </div>
        <div className={cn('p-2.5 rounded-lg', color)}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {to && (
        <div className="mt-3 flex items-center gap-1 text-xs text-primary font-medium opacity-0 group-hover:opacity-100 transition-opacity">
          View all <ArrowUpRight className="h-3.5 w-3.5" />
        </div>
      )}
    </div>
  )
  return to ? <Link to={to}>{inner}</Link> : inner
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [projects, setProjects]   = useState([])
  const [allIssues, setAllIssues] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  useEffect(() => {
    const load = async () => {
      try {
        const projectList = await projectsApi.list()
        setProjects(projectList)
        const results = await Promise.allSettled(projectList.map((p) => issuesApi.list(p.id)))
        setAllIssues(results.filter((r) => r.status === 'fulfilled').flatMap((r) => r.value))
      } catch { /* silent */ } finally { setIsLoading(false) }
    }
    load()
  }, [])

  const totalIssues  = allIssues.length
  const openIssues   = allIssues.filter((i) => i.status !== 'DONE').length
  const doneIssues   = allIssues.filter((i) => i.status === 'DONE').length
  const highPriority = allIssues.filter((i) => i.priority === 'HIGH' && i.status !== 'DONE').length
  const donePercent  = totalIssues > 0 ? Math.round((doneIssues / totalIssues) * 100) : 0

  const byStatus = {
    TODO:           allIssues.filter((i) => i.status === 'TODO').length,
    IN_PROGRESS:    allIssues.filter((i) => i.status === 'IN_PROGRESS').length,
    READY_FOR_TEST: allIssues.filter((i) => i.status === 'READY_FOR_TEST').length,
    DONE:           doneIssues,
  }

  const recentIssues = [...allIssues]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5)

  const myProjects = projects.filter((p) => p.owner).slice(0, 4)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            {greeting}, {user?.name?.split(' ')[0] ?? 'there'} 👋
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Here's an overview of your projects and issues.
          </p>
        </div>
        <Link to="/dashboard/projects">
          <Button size="sm"><Plus className="h-4 w-4" /> New Project</Button>
        </Link>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={FolderKanban} label="Total Projects"
          value={isLoading ? '—' : projects.length}
          sub={`${projects.filter(p => p.owner).length} owned · ${projects.filter(p => !p.owner).length} member`}
          color="bg-blue-50 text-blue-600" to="/dashboard/projects" />
        <StatCard icon={Bug} label="Open Issues"
          value={isLoading ? '—' : openIssues}
          sub={`across ${projects.length} project${projects.length !== 1 ? 's' : ''}`}
          color="bg-violet-50 text-violet-600" />
        <StatCard icon={CheckCircle2} label="Resolved"
          value={isLoading ? '—' : doneIssues}
          sub={`${donePercent}% completion rate`}
          color="bg-emerald-50 text-emerald-600" />
        <StatCard icon={AlertTriangle} label="High Priority"
          value={isLoading ? '—' : highPriority}
          sub="open issues needing attention"
          color="bg-rose-50 text-rose-600" />
      </div>

      {/* Middle row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Breakdown */}
        <div className="bg-card rounded-xl border p-5">
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp className="h-4 w-4 text-primary" />
            <h2 className="font-display font-semibold text-foreground">Issue Breakdown</h2>
          </div>
          <div className="space-y-4">
            {Object.entries(byStatus).map(([status, count]) => {
              const meta = STATUS_META[status]
              const pct  = totalIssues > 0 ? Math.round((count / totalIssues) * 100) : 0
              return (
                <div key={status}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <span className={cn('h-2 w-2 rounded-full', meta.dot)} />
                      {meta.label}
                    </span>
                    <span className="font-semibold text-foreground tabular-nums">
                      {isLoading ? '—' : count}
                      <span className="text-muted-foreground font-normal ml-1 text-xs">({pct}%)</span>
                    </span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div className={cn('h-full rounded-full transition-all duration-700', meta.dot)}
                      style={{ width: isLoading ? '0%' : `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
          {totalIssues > 0 ? (
            <div className="mt-5 rounded-lg bg-primary/5 border border-primary/20 px-4 py-3 text-center">
              <p className="text-sm text-primary font-semibold">{donePercent}% complete</p>
              <p className="text-xs text-muted-foreground">{doneIssues} of {totalIssues} issues resolved</p>
            </div>
          ) : !isLoading && (
            <div className="mt-5 rounded-lg bg-muted/50 px-4 py-6 text-center">
              <p className="text-sm text-muted-foreground">No issues yet</p>
              <Link to="/dashboard/projects" className="text-xs text-primary hover:underline mt-1 inline-block">
                Create a project to get started
              </Link>
            </div>
          )}
        </div>

        {/* Recent Issues */}
        <div className="lg:col-span-2 bg-card rounded-xl border p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-foreground">Recent Issues</h2>
            <Link to="/dashboard/projects" className="text-xs text-primary hover:underline font-medium">View projects</Link>
          </div>
          {isLoading ? (
            <div className="space-y-3 animate-pulse">
              {[...Array(5)].map((_, i) => <div key={i} className="h-10 bg-muted rounded-lg" />)}
            </div>
          ) : recentIssues.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Bug className="h-8 w-8 text-muted-foreground/30 mb-3" />
              <p className="text-sm text-muted-foreground">No issues yet</p>
            </div>
          ) : (
            <div className="space-y-1">
              {recentIssues.map((issue) => {
                const meta = STATUS_META[issue.status] ?? STATUS_META.TODO
                const pIcon = issue.priority === 'HIGH' ? '▲' : issue.priority === 'LOW' ? '▽' : '◈'
                const pColor = issue.priority === 'HIGH' ? 'text-rose-500' : issue.priority === 'LOW' ? 'text-slate-400' : 'text-amber-500'
                return (
                  <div key={issue.id} className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted/50 transition-colors">
                    <span className={cn('text-sm shrink-0', pColor)}>{pIcon}</span>
                    <p className="flex-1 text-sm font-medium text-foreground truncate">{issue.title}</p>
                    {issue.attachments?.length > 0 && (
                      <span className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                        <Paperclip className="h-3 w-3" />{issue.attachments.length}
                      </span>
                    )}
                    <Badge variant="secondary" className={cn('text-[10px] px-2 py-0 gap-1 border-0 shrink-0', meta.badge)}>
                      <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot)} />
                      {meta.label}
                    </Badge>
                    <span className="text-xs text-muted-foreground shrink-0 hidden sm:block">{issue.createdBy}</span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* My Projects */}
        <div className="lg:col-span-2 bg-card rounded-xl border p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-foreground">My Projects</h2>
            <Link to="/dashboard/projects">
              <Button variant="outline" size="sm"><Plus className="h-3.5 w-3.5" /> New</Button>
            </Link>
          </div>
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-pulse">
              {[...Array(4)].map((_, i) => <div key={i} className="h-16 bg-muted rounded-lg" />)}
            </div>
          ) : myProjects.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <FolderKanban className="h-8 w-8 text-muted-foreground/30 mb-3" />
              <p className="text-sm text-muted-foreground">You don't own any projects yet</p>
              <Link to="/dashboard/projects">
                <Button size="sm" className="mt-3"><Plus className="h-4 w-4" /> Create Project</Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {myProjects.map((project) => {
                const projectIssues = allIssues.filter((i) => i.projectId === project.id)
                const open = projectIssues.filter((i) => i.status !== 'DONE').length
                const done = projectIssues.filter((i) => i.status === 'DONE').length
                const color = PROJECT_COLORS[project.id?.charCodeAt(0) % PROJECT_COLORS.length] ?? PROJECT_COLORS[0]
                return (
                  <Link key={project.id} to={`/dashboard/projects/${project.id}`}>
                    <div className="flex items-center gap-3 rounded-lg border p-3 hover:border-primary/30 hover:bg-muted/30 hover:shadow-sm transition-all group">
                      <div className={cn('h-9 w-9 rounded-lg flex items-center justify-center text-white font-bold text-sm shrink-0', color)}>
                        {project.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">{project.name}</p>
                        <p className="text-xs text-muted-foreground">{open} open · {done} done</p>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                    </div>
                  </Link>
                )
              })}
              {projects.length > 4 && (
                <Link to="/dashboard/projects"
                  className="flex items-center justify-center rounded-lg border border-dashed p-3 text-sm text-muted-foreground hover:text-foreground hover:border-border transition-colors">
                  +{projects.length - 4} more projects
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="bg-card rounded-xl border p-5">
          <div className="flex items-center gap-2 mb-4">
            <CircleDot className="h-4 w-4 text-primary" />
            <h2 className="font-display font-semibold text-foreground">Recent Activity</h2>
          </div>
          <div className="space-y-4">
            {ACTIVITY.map((item, i) => {
              const meta = STATUS_META[item.status]
              return (
                <div key={i} className="flex items-start gap-2.5">
                  <span className={cn('h-2 w-2 rounded-full mt-1.5 shrink-0', meta.dot)} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-foreground leading-snug">
                      <span className="font-semibold">{item.user}</span>
                      {' '}{item.action}{' '}
                      <span className="text-muted-foreground italic">"{item.target}"</span>
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{item.time}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}