import { useState } from 'react'
import { ArrowRight, Eye, EyeOff, Lock } from 'lucide-react'

export default function LoginPage({ onLogin, onNavigate }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [error, setError] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (!email.trim() || !password.trim()) {
      setError('Enter both an email address and password to continue.')
      return
    }
    setError('')
    onLogin(email.trim(), rememberMe)
  }

  return (
    <div className="login-wrap">
      <div className="card login-split">
        <div className="login-left">
          <div>
            <div className="eyebrow">05 / WORKSPACE ACCESS</div>
            <h1 className="serif-title login-hero-title">
              Pick up
              <br />
              where you left off.
            </h1>
            <p className="login-left-desc">
              Revisit your case files and constitutional study conversations in
              one place.
            </p>
          </div>

          <div className="blueprint-box" aria-hidden="true">
            <svg viewBox="0 0 360 190" className="blueprint-svg">
              <defs>
                <pattern
                  id="loginGrid"
                  width="20"
                  height="20"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 20 0 L 0 0 0 20"
                    fill="none"
                    stroke="rgba(125, 211, 252, 0.08)"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>
              <rect width="360" height="190" fill="url(#loginGrid)" />
              <line
                x1="80"
                y1="95"
                x2="280"
                y2="95"
                stroke="rgba(125, 211, 252, 0.25)"
                strokeDasharray="3 4"
              />
              <line
                x1="180"
                y1="18"
                x2="180"
                y2="172"
                stroke="rgba(125, 211, 252, 0.25)"
                strokeDasharray="3 4"
              />
              <circle
                cx="180"
                cy="95"
                r="66"
                fill="none"
                stroke="rgba(125, 211, 252, 0.35)"
                strokeDasharray="2 3"
              />
              <circle
                cx="180"
                cy="95"
                r="52"
                fill="none"
                stroke="rgba(125, 211, 252, 0.25)"
              />
              {/* Stylized scales */}
              <line x1="180" y1="62" x2="180" y2="124" stroke="#7DD3FC" strokeWidth="1.5" />
              <line x1="158" y1="124" x2="202" y2="124" stroke="#7DD3FC" strokeWidth="1.5" />
              <line x1="146" y1="74" x2="214" y2="74" stroke="#7DD3FC" strokeWidth="1.5" />
              <path d="M146 74 L134 102 L158 102 Z" fill="none" stroke="#7DD3FC" strokeWidth="1.3" />
              <path d="M214 74 L202 102 L226 102 Z" fill="none" stroke="#7DD3FC" strokeWidth="1.3" />
              {/* Crosshairs */}
              <path d="M26 30 H40 M33 23 V37" stroke="rgba(125,211,252,0.35)" strokeWidth="1" />
              <path d="M318 152 H332 M325 145 V159" stroke="rgba(125,211,252,0.35)" strokeWidth="1" />
            </svg>
          </div>

          <div className="fig-top login-fig-footer">
            <span>BENCHLINE WORKSPACE</span>
            <span>FIG. 02</span>
          </div>
        </div>

        <div className="login-right">
          <div className="lock-badge">
            <Lock size={15} strokeWidth={1.8} />
          </div>
          <h2 className="serif-title login-form-title">Log in</h2>
          <p className="login-form-sub">
            Enter your email and password to access your workspace.
          </p>

          <form onSubmit={handleSubmit} className="login-form">
            <label className="field-label">
              <span>Email address</span>
              <input
                type="email"
                className="text-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>

            <label className="field-label">
              <span>Password</span>
              <div className="password-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="text-input password-input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="eye-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </label>

            <div className="login-meta-row">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>
              <button
                type="button"
                className="text-link"
                onClick={() =>
                  setError('Workspace sign-in is local to this browser session.')
                }
              >
                Forgot password?
              </button>
            </div>

            {error && <div className="inline-alert">{error}</div>}

            <button type="submit" className="btn-primary btn-full">
              <span>Log in</span>
              <ArrowRight size={15} strokeWidth={2} />
            </button>
          </form>

          <div className="login-divider" />

          <p className="login-explore">
            Just exploring?{' '}
            <button
              type="button"
              className="text-link strong"
              onClick={() => onNavigate('courtroom')}
            >
              Continue to courtroom
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}
