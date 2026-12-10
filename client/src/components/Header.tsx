import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'

export default function Header() {
  const { me, logout } = useAuth()
  const navigate = useNavigate()

  async function signOut() {
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch {
      alert('Could not sign out. Please try again.')
    }
  }

  return (
    <header className="topbar">
      <Link to="/words" className="brand">
        <span className="logo small">V</span>
        <span>Vocabulary</span>
      </Link>
      <nav className="nav">
        <NavLink to="/words">Dictionary</NavLink>
        <NavLink to="/lists">My lists</NavLink>
      </nav>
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
