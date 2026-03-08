import api from './auth'

export const STATUSES = ['TODO', 'IN_PROGRESS', 'READY_FOR_TEST', 'DONE']

export const STATUS_META = {
  TODO:            { label: 'To Do',           color: 'bg-slate-100 text-slate-700',   dot: 'bg-slate-400'   },
  IN_PROGRESS:     { label: 'In Progress',      color: 'bg-blue-100 text-blue-700',     dot: 'bg-blue-500'    },
  READY_FOR_TEST:  { label: 'Ready for Test',   color: 'bg-amber-100 text-amber-700',   dot: 'bg-amber-500'   },
  DONE:            { label: 'Done',             color: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500' },
}

export const PRIORITY_META = {
  LOW:    { label: 'Low',    color: 'text-slate-500',   icon: '▽' },
  MEDIUM: { label: 'Medium', color: 'text-amber-500',   icon: '◈' },
  HIGH:   { label: 'High',   color: 'text-rose-500',    icon: '▲' },
}

export const issuesApi = {
  /**
   * GET /projects/:projectId/issues
   */
  list: async (projectId) => {
    const res = await api.get(`/projects/${projectId}/issues`)
    return res.data
  },

  /**
   * POST /projects/:projectId/issues  (multipart/form-data)
   * @param {string} projectId
   * @param {{ title, description, files?: File[] }} data
   */
  create: async (projectId, { title, description, priority = 'MEDIUM', files = [] }) => {
    const form = new FormData()
    form.append('title', title)
    form.append('description', description)
    form.append('priority', priority)
    files.forEach((f) => form.append('files', f))
    const res = await api.post(`/projects/${projectId}/issues`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data
  },

  /**
   * PATCH /projects/:projectId/issues/:issueId
   * @param {string} projectId
   * @param {string} issueId
   * @param {Partial<{ status, title, description, priority }>} data
   */
  update: async (projectId, issueId, data) => {
    const res = await api.patch(`/projects/${projectId}/issues/${issueId}`, data)
    return res.data
  },

  /**
   * DELETE /projects/:projectId/issues/:issueId
   */
  delete: async (projectId, issueId) => {
    const res = await api.delete(`/projects/${projectId}/issues/${issueId}`)
    return res.data
  },
}