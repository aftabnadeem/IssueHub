import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Mail, RefreshCw, CheckCircle2, Clock,
  User, FolderOpen, Loader2, InboxIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { invitesApi } from '@/api/invites'

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  return `${days}d ago`
}

function InviteCardSkeleton() {
  return (
    <div className="animate-pulse bg-card rounded-xl border p-5 flex flex-col sm:flex-row sm:items-center gap-4">
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <div className="h-11 w-11 rounded-xl bg-muted shrink-0" />
        <div className="space-y-2 flex-1">
          <div className="h-4 w-2/5 rounded bg-muted" />
          <div className="h-3 w-3/5 rounded bg-muted" />
        </div>
      </div>
      <div className="h-9 w-28 rounded-lg bg-muted shrink-0" />
    </div>
  )
}

function InviteCard({ invite, onAccepted }) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [accepted, setAccepted] = useState(false)
  const navigate = useNavigate()

  const handleAccept = async () => {
    setError('')
    setIsLoading(true)
    try {
      await invitesApi.accept(invite.projectId)
      setAccepted(true)
      onAccepted(invite.id)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to accept invite')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div
      className={`bg-card rounded-xl border transition-all duration-300 overflow-hidden
        ${accepted ? 'opacity-60' : 'hover:border-primary/30 hover:shadow-sm'}`}
    >
      <div className="p-5 flex flex-col sm:flex-row sm:items-center gap-4">
        {/* Icon + info */}
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <FolderOpen className="h-5 w-5 text-primary" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display font-semibold text-foreground truncate">
                {invite.projectName}
              </h3>
              {accepted && (
                <Badge variant="success" className="gap-1 shrink-0">
                  <CheckCircle2 className="h-3 w-3" />
                  Joined
                </Badge>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <User className="h-3 w-3" />
                Invited by <span className="font-medium text-foreground ml-1">{invite.invitedBy}</span>
              </span>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Mail className="h-3 w-3" />
                {invite.email}
              </span>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                {timeAgo(invite.invitedAt)}
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {accepted ? (
            <Button
              size="sm"
              variant="outline"
              onClick={() => navigate(`/dashboard/projects/${invite.projectId}`)}
            >
              <FolderOpen className="h-4 w-4" />
              Open Project
            </Button>
          ) : (
            <Button size="sm" onClick={handleAccept} disabled={isLoading}>
              {isLoading ? (
                <><Loader2 className="h-4 w-4 animate-spin" />Accepting…</>
              ) : (
                <><CheckCircle2 className="h-4 w-4" />Accept Invite</>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Inline error */}
      {error && (
        <div className="px-5 pb-4">
          <Alert variant="destructive" className="py-2">
            <AlertDescription className="text-xs">{error}</AlertDescription>
          </Alert>
        </div>
      )}
    </div>
  )
}

export default function InvitesPage() {
  const [invites, setInvites] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchInvites = useCallback(async () => {
    setIsLoading(true)
    setError('')
    try {
      const data = await invitesApi.list()
      setInvites(data)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load invites')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => { fetchInvites() }, [fetchInvites])

  // Remove invite from list once accepted (after a short delay so user sees "Joined" state)
  const handleAccepted = (inviteId) => {
    setTimeout(() => {
      setInvites((prev) => prev.filter((i) => i.id !== inviteId))
    }, 2000)
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Invites</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isLoading
              ? 'Loading…'
              : invites.length === 0
              ? 'No pending invites'
              : `${invites.length} pending invite${invites.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchInvites} disabled={isLoading}>
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Refresh</span>
        </Button>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive flex items-center gap-2">
          {error}
          <button onClick={fetchInvites} className="ml-auto underline text-xs">Retry</button>
        </div>
      )}

      {/* Skeletons */}
      {isLoading && (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => <InviteCardSkeleton key={i} />)}
        </div>
      )}

      {/* Invite list */}
      {!isLoading && !error && invites.length > 0 && (
        <div className="space-y-3">
          {invites.map((invite) => (
            <InviteCard key={invite.id} invite={invite} onAccepted={handleAccepted} />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !error && invites.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center border rounded-xl bg-card">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted mb-4">
            <InboxIcon className="h-8 w-8 text-muted-foreground" />
          </div>
          <h2 className="font-display text-xl font-semibold text-foreground mb-2">
            No pending invites
          </h2>
          <p className="text-muted-foreground text-sm max-w-xs">
            When someone invites you to their project, it will appear here.
          </p>
        </div>
      )}
    </div>
  )
}
