import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Loader2, FolderPlus } from 'lucide-react'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
  DialogDescription, DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { projectsApi } from '@/api/projects'

export function CreateProjectModal({ open, onClose, onCreated }) {
  const [serverError, setServerError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const onSubmit = async (data) => {
    setServerError('')
    setIsLoading(true)
    try {
      const project = await projectsApi.create({ name: data.name })
      reset()
      onCreated(project)
      onClose()
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to create project')
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    reset()
    setServerError('')
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <FolderPlus className="h-4 w-4 text-primary" />
            </div>
            <DialogTitle>New Project</DialogTitle>
          </div>
          <DialogDescription>
            Create a new project to track your issues and collaborate with your team.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="px-6 pb-4 space-y-4">
            {serverError && (
              <Alert variant="destructive">
                <AlertDescription>{serverError}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="project-name">Project name</Label>
              <Input
                id="project-name"
                placeholder="e.g. Kanban MVP, Backend API…"
                autoFocus
                {...register('name', {
                  required: 'Project name is required',
                  minLength: { value: 2, message: 'At least 2 characters' },
                  maxLength: { value: 80, message: 'Max 80 characters' },
                })}
              />
              {errors.name && (
                <p className="text-xs text-destructive">{errors.name.message}</p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Creating…</>
              ) : (
                'Create Project'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
