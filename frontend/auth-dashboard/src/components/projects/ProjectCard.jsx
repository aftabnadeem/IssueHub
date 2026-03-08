import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MoreHorizontal, Pencil, Trash2, UserPlus, ArrowRight, Crown } from 'lucide-react'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

// Deterministic colour from project id for the icon bg
const PROJECT_COLORS = [
  'from-blue-500 to-blue-600',
  'from-violet-500 to-violet-600',
  'from-emerald-500 to-emerald-600',
  'from-amber-500 to-amber-600',
  'from-rose-500 to-rose-600',
  'from-cyan-500 to-cyan-600',
  'from-fuchsia-500 to-fuchsia-600',
  'from-teal-500 to-teal-600',
]

function colorFor(id = '') {
  const idx = id.charCodeAt(0) % PROJECT_COLORS.length
  return PROJECT_COLORS[idx]
}

function initials(name = '') {
  return name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')
}

export function ProjectCard({ project, onEdit, onDelete, onInvite }) {
  const navigate = useNavigate()
  const gradient = colorFor(project.id)

  return (
    <div className="group relative flex flex-col bg-card rounded-xl border hover:border-primary/30 hover:shadow-md transition-all duration-200 overflow-hidden">
      {/* Top accent bar */}
      <div className={`h-1 w-full bg-gradient-to-r ${gradient}`} />

      <div className="p-5 flex-1 flex flex-col gap-4">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2">
          {/* Icon + name */}
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${gradient} text-white text-sm font-bold shadow-sm`}
            >
              {initials(project.name)}
            </div>
            <div className="min-w-0">
              <h3 className="font-display font-semibold text-foreground truncate leading-tight">
                {project.name}
              </h3>
              <div className="mt-0.5">
                {project.owner ? (
                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0 gap-1">
                    <Crown className="h-2.5 w-2.5" />
                    Owner
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                    Member
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Actions — only owner can edit/delete/invite */}
          {project.owner && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuLabel>Project Actions</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onInvite(project)} className="gap-2">
                  <UserPlus className="h-4 w-4 text-blue-500" />
                  Invite member
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEdit(project)} className="gap-2">
                  <Pencil className="h-4 w-4 text-amber-500" />
                  Edit name
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => onDelete(project)}
                  className="gap-2 text-destructive focus:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Footer */}
        <button
          onClick={() => navigate(`/dashboard/projects/${project.id}`)}
          className="flex items-center justify-between text-xs text-muted-foreground hover:text-primary transition-colors group/link"
        >
          <span>View issues</span>
          <ArrowRight className="h-3.5 w-3.5 group-hover/link:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </div>
  )
}
