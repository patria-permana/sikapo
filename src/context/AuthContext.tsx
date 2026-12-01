import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { AuthUser } from '../types'
import {
  api,
  clearSession,
  getToken,
  loadUser,
  saveUser,
  setToken,
} from '../lib/api'

interface AuthContextValue {
  user: AuthUser | null
  loading: boolean
  login: (email: string, password: string) => Promise<AuthUser>
  register: (payload: {
    nama: string
    email: string
    password: string
    password_confirmation: string
  }) => Promise<AuthUser>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => (getToken() ? loadUser() : null))
  const [loading, setLoading] = useState<boolean>(() => Boolean(getToken()))

  useEffect(() => {
    let active = true

    if (!getToken()) {
      setLoading(false)
      return () => {
        active = false
      }
    }

    api
      .me()
      .then((freshUser) => {
        if (!active) return
        setUser(freshUser)
        saveUser(freshUser)
      })
      .catch(() => {
        if (!active) return
        clearSession()
        setUser(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession()
      setUser(null)
    }
    window.addEventListener('sikapo:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('sikapo:unauthorized', handleUnauthorized)
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const response = await api.login(email, password)
    setToken(response.token)
    saveUser(response.user)
    setUser(response.user)
    return response.user
  }, [])

  const register = useCallback(
    async (payload: {
      nama: string
      email: string
      password: string
      password_confirmation: string
    }) => {
      const response = await api.register(payload)
      setToken(response.token)
      saveUser(response.user)
      setUser(response.user)
      return response.user
    },
    [],
  )

  const logout = useCallback(async () => {
    try {
      await api.logout()
    } catch {
      /* ignore network errors on logout */
    }
    clearSession()
    setUser(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, login, register, logout }),
    [user, loading, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth harus dipakai di dalam AuthProvider')
  }
  return context
}
