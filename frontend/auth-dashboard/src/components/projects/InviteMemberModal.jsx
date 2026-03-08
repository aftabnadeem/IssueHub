import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Loader2, UserPlus, CheckCircle2, Mail } from 'lucide-react'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
  DialogDescription, DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { projectsApi } from '@/api/projects'

export function InviteMemberModal({ open, onClose, project }) {
  const [serverError, setServerError] = useState('')
  const [successEmail, setSuccessEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const onSubmit = async (data) => {
    setServerError('')
    setSuccessEmail('')
    setIsLoading(true)
    try {
      await projectsApi.invite(project.id, { email: data.email })
      setSuccessEmail(data.email)
      reset()
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to send invite')
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    reset()
    setServerError('')
    setSuccessEmail('')
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50">
              <UserPlus className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <DialogTitle>Invite Member</DialogTitle>
            </div>
          </div>
          <DialogDescription>
            Invite someone to <span className="font-medium text-foreground">"{project?.name}"</span>.
            They'll receive a notification to accept.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="px-6 pb-4 space-y-4">
            {serverError && (
              <Alert variant="destructive">
                <AlertDescription>{serverError}</AlertDescription>
              </Alert>
            )}

            {successEmail && (
              <Alert className="bg-emerald-50 border-emerald-200 text-emerald-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <AlertDescription>
                  Invite sent to <span className="font-medium">{successEmail}</span>
                </AlertDescription>
              </Alert>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="invite-email">Email address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="invite-email"
                  type="email"
                  placeholder="colleague@example.com"
                  className="pl-9"
                  autoFocus
                  {...register('email', {
                    required: 'Email is required',
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: 'Enter a valid email address',
                    },
                  })}
                />
              </div>
              {errors.email && (
                <p className="text-xs text-destructive">{errors.email.message}</p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Close
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</>
              ) : (
                'Send Invite'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
