import api from './auth'

export const projectsApi = {
  /**
   * GET /projects — list all projects for current user
   * @returns {Promise<Array<{ id, name, owner }>>}
   */
  list: async () => {
    const res = await api.get('/projects')
    return res.data
  },

  /**
   * POST /projects — create a new project
   * @param {{ name: string }} data
   * @returns {Promise<{ id, name }>}
   */
  create: async (data) => {
    const res = await api.post('/projects', data)
    return res.data
  },

  /**
   * PUT /projects/:id — edit a project (integrate API later)
   * @param {string} id
   * @param {{ name: string }} data
   */
  update: async (id, data) => {
    const res = await api.put(`/projects/${id}`, data)
    return res.data
  },

  /**
   * DELETE /projects/:id — delete a project (integrate API later)
   * @param {string} id
   */
  delete: async (id) => {
    const res = await api.delete(`/projects/${id}`)
    return res.data
  },

  /**
   * POST /projects/:id/invite — invite a user by email
   * @param {string} projectId
   * @param {{ email: string }} data
   */
  invite: async (projectId, data) => {
    const res = await api.post(`/projects/${projectId}/invite`, data)
    return res.data
  },
}
