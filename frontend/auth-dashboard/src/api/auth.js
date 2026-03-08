import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8080'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT token to every request if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle global 401 — redirect to login
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export const authApi = {
  /**
   * POST /auth/register
   * @param {{ name: string, email: string, password: string }} data
   * @returns {Promise<{ id, email, name, createdAt, updatedAt }>}
   */
  register: async (data) => {
    const res = await api.post('/auth/register', data)
    return res.data
  },

  /**
   * POST /auth/login
   * @param {{ email: string, password: string }} data
   * @returns {Promise<{ token: string }>}
   */
  login: async (data) => {
    const res = await api.post('/auth/login', data)
    return res.data
  },
}

export default api
