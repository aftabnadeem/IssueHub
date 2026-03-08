import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Loader2, Pencil } from 'lucide-react'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { issuesApi, STATUSES, STATUS_META } from '@/api/issues'

export function EditIssueModal({ open, onClose, projectId, issue, onUpdated }) {
  const [serverError, setServerError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  useEffect(() => {
    if (issue) reset({ title: issue.title, description: issue.description, status: issue.status })
  }, [issue, reset])

  const onSubmit = async (data) => {
    setServerError('')
    setIsLoading(true)
    try {
      const updated = await issuesApi.update(projectId, issue.id, data)
      onUpdated({ ...issue, ...data, ...updated })
      onClose()
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to update issue')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50">
              <Pencil className="h-4 w-4 text-amber-600" />
            </div>
            <DialogTitle>Edit Issue</DialogTitle>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="px-6 pb-2 space-y-4">
            {serverError && <Alert variant="destructive"><AlertDescription>{serverError}</AlertDescription></Alert>}

            <div className="space-y-1.5">
              <Label>Title <span className="text-destructive">*</span></Label>
              <Input autoFocus {...register('title', { required: 'Title is required', minLength: { value: 3, message: 'At least 3 characters' } })} />
              {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea rows={3} {...register('description')} />
            </div>

            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select {...register('status')}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{STATUS_META[s].label}</option>
                ))}
              </Select>
            </div>
          </div>

          <DialogFooter className="mt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>Cancel</Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? <><Loader2 className="h-4 w-4 animate-spin" />Saving…</> : 'Save Changes'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
