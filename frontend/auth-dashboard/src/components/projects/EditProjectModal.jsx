import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Loader2, Pencil } from 'lucide-react'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
  DialogDescription, DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { projectsApi } from '@/api/projects'

export function EditProjectModal({ open, onClose, project, onUpdated }) {
  const [serverError, setServerError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  useEffect(() => {
    if (project) reset({ name: project.name })
  }, [project, reset])

  const onSubmit = async (data) => {
    setServerError('')
    setIsLoading(true)
    try {
      const updated = await projectsApi.update(project.id, { name: data.name })
      onUpdated({ ...project, name: data.name, ...updated })
      onClose()
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to update project')
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    setServerError('')
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50">
              <Pencil className="h-4 w-4 text-amber-600" />
            </div>
            <DialogTitle>Edit Project</DialogTitle>
          </div>
          <DialogDescription>Rename your project.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="px-6 pb-4 space-y-4">
            {serverError && (
              <Alert variant="destructive">
                <AlertDescription>{serverError}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="edit-name">Project name</Label>
              <Input
                id="edit-name"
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
                <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</>
              ) : (
                'Save Changes'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
