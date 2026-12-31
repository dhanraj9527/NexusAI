
import { useState } from 'react'
import { login } from '../services/authService'
import './Login.css'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await login(email, password)
      window.location.reload()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Login failed'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">

      <div className="login-background">
        <div className="glow glow-one"></div>
        <div className="glow glow-two"></div>
      </div>

      <div className="login-container">

        {/* Left branding section */}
        <div className="login-branding">

          <div className="login-brand">
            <div className="login-logo">N</div>
            <span>NexusAI</span>
          </div>

          <div className="branding-content">
            <span className="branding-tag">
              INTELLIGENT KNOWLEDGE WORKSPACE
            </span>

            <h1>
              Your knowledge.
              <br />
              <span>Connected intelligently.</span>
            </h1>

            <p>
              Bring your documents, information and ideas
              together. Discover insights through the power
              of AI.
            </p>

            <div className="branding-features">
              <div className="feature-item">
                <span className="feature-icon">✦</span>
                <span>AI-powered knowledge discovery</span>
              </div>

              <div className="feature-item">
                <span className="feature-icon">◈</span>
                <span>Intelligent document understanding</span>
              </div>

              <div className="feature-item">
                <span className="feature-icon">⌘</span>
                <span>Context-aware conversations</span>
              </div>
            </div>
          </div>

          <div className="branding-footer">
            NexusAI · Agentic Knowledge Intelligence Platform
          </div>

        </div>

        {/* Right login section */}
        <div className="login-form-section">

          <form className="login-card" onSubmit={handleLogin}>

            <div className="mobile-login-brand">
              <div className="login-logo">N</div>
              <span>NexusAI</span>
            </div>

            <div className="login-heading">
              <span className="welcome-label">WELCOME BACK</span>
              <h2>Sign in</h2>
              <p>Enter your credentials to access your workspace.</p>
            </div>

            <div className="form-group">
              <label htmlFor="email">Email address</label>

              <div className="input-wrapper">
                <span className="input-icon">✉</span>

                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>

              <div className="input-wrapper">
                <span className="input-icon">♙</span>

                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? 'Hide password' : 'Show password'
                  }
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {error && (
              <div className="login-error" role="alert">
                <span>!</span>
                {error}
              </div>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? (
                'Signing in...'
              ) : (
                <>
                  Sign in to NexusAI
                  <span>→</span>
                </>
              )}
            </button>

            <div className="login-security">
              <span>◈</span>
              Your workspace is protected by secure authentication.
            </div>

          </form>

        </div>

      </div>

    </div>
  )
}

export default Login
