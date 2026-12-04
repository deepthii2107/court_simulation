import { ArrowUpRight, Scale } from 'lucide-react'

const NAV_ITEMS = [
  { id: 'courtroom', label: 'Courtroom' },
  { id: 'cases', label: 'Case files' },
  { id: 'chatbot', label: 'Chatbot' },
  { id: 'about', label: 'About' },
]

export default function Navbar({ activeTab, onNavigate, userEmail, onLogout }) {
  return (
    <header className="topbar">
      <div className="container topbar-inner">
        <button
          type="button"
          className="brand-btn"
          onClick={() => onNavigate('courtroom')}
        >
          <span className="brand-icon">
            <Scale size={16} strokeWidth={1.8} />
          </span>
          <span className="brand-name">Benchline</span>
        </button>

        <nav className="nav-links" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-tab ${activeTab === item.id ? 'is-active' : ''}`}
              onClick={() => onNavigate(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="topbar-actions">
          {userEmail ? (
            <button
              type="button"
              className="login-pill is-signed-in"
              onClick={onLogout}
              title={`Signed in as ${userEmail}. Click to sign out.`}
            >
              <span>{userEmail.split('@')[0]}</span>
              <span className="pill-sep">· Sign out</span>
            </button>
          ) : (
            <button
              type="button"
              className={`login-pill ${activeTab === 'login' ? 'is-active' : ''}`}
              onClick={() => onNavigate('login')}
            >
              <span>Log in</span>
              <ArrowUpRight size={14} strokeWidth={1.8} />
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
