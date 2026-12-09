import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { api, tokenStore } from './api'

interface AuthValue {
  token: string | null
  login: (login: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState(tokenStore.get())

  async function login(login: string, password: string) {
    const data = await api<{ accessToken: string }>('/auth/sign-in', {
      method: 'POST',
      body: JSON.stringify({ login, password }),
    })
    tokenStore.set(data.accessToken)
    setToken(data.accessToken)
  }

  function logout() {
    tokenStore.clear()
    setToken(null)
  }

  return <AuthContext.Provider value={{ token, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}

export function RequireAuth({ children }: { children: ReactNode }) {
  const { token } = useAuth()
  if (!token) return <Navigate to="/login" replace />
  return children
}
