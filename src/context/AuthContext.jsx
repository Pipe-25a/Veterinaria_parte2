import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  api,
  clearToken,
  getToken,
  isTokenExpired,
  setToken,
  setUnauthorizedHandler,
  obtenerMensajeError,
} from '../services/api'
import { loginRequest, registerRequest } from '../services/authService'
import { normalizeRole } from '../data/roles'

const AuthContext = createContext(null)
const USER_KEY = 'auth_user'

const loadSession = () => {
  const token = getToken()
  if (!token) return null
  if (isTokenExpired(token)) {
    clearToken()
    localStorage.removeItem(USER_KEY)
    return null
  }

  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    clearToken()
    localStorage.removeItem(USER_KEY)
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadSession)
  const [loading, setLoading] = useState(false)

  const persist = useCallback((authResponse) => {
    const frontendUser = {
      id: authResponse.userId,
      name: authResponse.username,
      username: authResponse.username,
      email: authResponse.email,
      role: normalizeRole(authResponse.role),
    }
    setToken(authResponse.accessToken)
    localStorage.setItem(USER_KEY, JSON.stringify(frontendUser))
    setUser(frontendUser)
    return frontendUser
  }, [])

  const login = useCallback(async ({ email, password }) => {
    setLoading(true)
    try {
      const authResponse = await loginRequest({ identifier: email, password })
      const frontendUser = persist(authResponse)
      return { ok: true, user: frontendUser }
    } catch (error) {
      return { ok: false, error: obtenerMensajeError(error) }
    } finally {
      setLoading(false)
    }
  }, [persist])

  const register = useCallback(async ({ name, email, password }) => {
    setLoading(true)
    try {
      const authResponse = await registerRequest({ username: name, email, password })
      const frontendUser = persist(authResponse)
      return { ok: true, user: frontendUser }
    } catch (error) {
      return { ok: false, error: obtenerMensajeError(error) }
    } finally {
      setLoading(false)
    }
  }, [persist])

  const logout = useCallback(() => {
    clearToken()
    localStorage.removeItem(USER_KEY)
    setUser(null)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(logout)
  }, [logout])

  // Si la sesión guardada ya no es válida en el servidor (p. ej. se recreó la
  // base de datos), /auth/me responde 401 y el interceptor cierra la sesión.
  useEffect(() => {
    if (getToken()) api.get('/auth/me').catch(() => { })
  }, [])

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading, login, register, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)