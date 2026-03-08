import api from './auth'

export const commentsApi = {
  /**
   * GET /issues/:issueId/comments
   */
  list: async (issueId) => {
    const res = await api.get(`/issues/${issueId}/comments`)
    return res.data
  },

  /**
   * POST /issues/:issueId/comments  (multipart)
   * @param {string} issueId
   * @param {{ content: string, files?: File[] }} data
   */
  create: async (issueId, { content, files = [] }) => {
    const form = new FormData()
    form.append('content', content)
    files.forEach((f) => form.append('files', f))
    const res = await api.post(`/issues/${issueId}/comments`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data
  },

  /**
   * PATCH /issues/:issueId/comments/:commentId  (multipart)
   * @param {string} issueId
   * @param {string} commentId
   * @param {{ content?: string, files?: File[] }} data
   */
  update: async (issueId, commentId, { content, files = [] }) => {
    const form = new FormData()
    if (content !== undefined) form.append('content', content)
    files.forEach((f) => form.append('files', f))
    const res = await api.patch(`/issues/${issueId}/comments/${commentId}`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data
  },

  /**
   * DELETE /issues/:issueId/comments/:commentId
   */
  delete: async (issueId, commentId) => {
    await api.delete(`/issues/${issueId}/comments/${commentId}`)
  },

  /**
   * DELETE /issues/:issueId/comments/:commentId/attachments/:attachmentId
   */
  deleteAttachment: async (issueId, commentId, attachmentId) => {
    await api.delete(`/issues/${issueId}/comments/${commentId}/attachments/${attachmentId}`)
  },
}
