import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../auth'
import type { Me } from '../types'

export default function Header() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [me, setMe] = useState<Me | null>(null)

  useEffect(() => {
    api<Me>('/user/me').then(setMe).catch(() => setMe(null))
  }, [])

  function signOut() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="topbar">
      <Link to="/words" className="brand">
        <span className="logo small">V</span>
        <span>Vocabulary</span>
      </Link>
      <div className="topbar-right">
        {me && (
          <span className="avatar" title={`${me.first_name} ${me.last_name}`}>
            {me.first_name?.[0]}
            {me.last_name?.[0]}
          </span>
        )}
        {me && <span className="muted">{me.username}</span>}
        <button className="btn ghost" onClick={signOut}>
          Sign out
        </button>
      </div>
    </header>
  )
}
