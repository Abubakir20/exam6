import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { api, UNAUTHORIZED_EVENT } from './api'
import type { Me } from './types'

interface AuthValue {
  me: Me | null
  loading: boolean
  login: (login: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<Me | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    localStorage.removeItem('accessToken')
    const onUnauthorized = () => setMe(null)
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized)
    api<Me>('/user/me')
      .then(setMe)
      .catch(() => {})
      .finally(() => setLoading(false))
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized)
  }, [])

  async function login(login: string, password: string) {
    await api('/auth/sign-in', {
      method: 'POST',
      body: JSON.stringify({ login, password }),
    })
    setMe(await api<Me>('/user/me'))
  }

  async function logout() {
    await api('/auth/sign-out', { method: 'POST' })
    setMe(null)
  }

  return <AuthContext.Provider value={{ me, loading, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}

export function RequireAuth({ children }: { children: ReactNode }) {
  const { me, loading } = useAuth()
  if (loading) return <div className="empty">Loading…</div>
  if (!me) return <Navigate to="/login" replace />
  return children
}
