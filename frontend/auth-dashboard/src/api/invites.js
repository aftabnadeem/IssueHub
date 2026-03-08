import api from './auth'

export const invitesApi = {
  /**
   * GET /projects/invites — list all pending invites for current user
   * @returns {Promise<Array<{ id, projectId, projectName, email, invitedBy, invitedAt }>>}
   */
  list: async () => {
    const res = await api.get('/projects/invites')
    return res.data
  },

  /**
   * POST /projects/:projectId/accept-invite
   * @param {string} projectId
   */
  accept: async (projectId) => {
    const res = await api.post(`/projects/${projectId}/accept-invite`)
    return res.data
  },
}
