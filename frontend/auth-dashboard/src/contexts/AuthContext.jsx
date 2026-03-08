import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { authApi } from '@/api/auth'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [isLoading, setIsLoading] = useState(false)

  // Parse user from token on mount (JWT payload is base64)
  useEffect(() => {
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        // Store minimal user info — enrich via /me endpoint if needed
        setUser((prev) => prev ?? { id: payload.sub })
      } catch {
        localStorage.removeItem('token')
        setToken(null)
      }
    }
  }, [token])

  const register = useCallback(async (data) => {
    setIsLoading(true)
    try {
      const result = await authApi.register(data)
      return { success: true, data: result }
    } catch (err) {
      const message = err.response?.data?.message || 'Registration failed'
      return { success: false, message }
    } finally {
      setIsLoading(false)
    }
  }, [])

  const login = useCallback(async (data) => {
    setIsLoading(true)
    try {
      const result = await authApi.login(data)
      const { token: jwt } = result
      localStorage.setItem('token', jwt)
      setToken(jwt)
      const payload = JSON.parse(atob(jwt.split('.')[1]))
      setUser({ id: payload.sub, email: data.email })
      return { success: true }
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed'
      return { success: false, message }
    } finally {
      setIsLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
  }, [])

  const value = {
    user,
    token,
    isLoading,
    isAuthenticated: !!token,
    register,
    login,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
