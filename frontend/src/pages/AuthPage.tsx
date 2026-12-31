
import { useState } from 'react'
import { login, register } from '../services/authService'
import './AuthPage.css'

type AuthMode = 'login' | 'signup'

function AuthPage() {
  const [mode, setMode] = useState<AuthMode>('login')

  // Login fields
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  // Signup fields
  const [name, setName] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  // UI states
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode)
    setError('')
    setSuccess('')
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await login(email, password)
      window.location.reload()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Login failed.'
      )
    } finally {
      setLoading(false)
    }
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    setLoading(true)

    try {
      const response = await register(name, email, password)

      setSuccess(response.message)

      setTimeout(() => {
        setMode('login')
        setPassword('')
        setConfirmPassword('')
        setSuccess('')
      }, 1500)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Registration failed.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-background">
        <div className="auth-glow auth-glow-one"></div>
        <div className="auth-glow auth-glow-two"></div>
      </div>

      <div className="auth-container">

        {/* Left branding section */}
        <div className="auth-branding">
          <div className="auth-brand">
            <div className="auth-logo">N</div>
            <span>NexusAI</span>
          </div>

          <div className="auth-brand-content">
            <span className="auth-tag">
              YOUR KNOWLEDGE WORKSPACE
            </span>

            <h1>
              Your knowledge.
              <br />
              <span>Connected with AI.</span>
            </h1>

            <p>
              Bring your documents, knowledge and ideas together.
              Ask questions and discover insights with AI.
            </p>

            <div className="auth-highlight">
              <span>✦</span>
              <div>
                <strong>
                  One workspace. Endless possibilities.
                </strong>
                <p>
                  Discover a smarter way to work with information.
                </p>
              </div>
            </div>
          </div>

          <div className="auth-brand-footer">
            NexusAI · Agentic Knowledge Intelligence Platform
          </div>
        </div>

        {/* Right authentication section */}
        <div className="auth-form-section">
          <div className="auth-card">

            <div className="auth-mobile-brand">
              <div className="auth-logo">N</div>
              <span>NexusAI</span>
            </div>

            {/* Tabs */}
            <div className="auth-tabs">
              <button
                type="button"
                className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
                onClick={() => switchMode('login')}
              >
                Sign In
              </button>

              <button
                type="button"
                className={`auth-tab ${mode === 'signup' ? 'active' : ''}`}
                onClick={() => switchMode('signup')}
              >
                Create Account
              </button>
            </div>

            <div className="auth-heading">
              <span>
                {mode === 'login' ? 'WELCOME BACK' : 'GET STARTED'}
              </span>

              <h2>
                {mode === 'login'
                  ? 'Sign in to NexusAI'
                  : 'Create your account'}
              </h2>

              <p>
                {mode === 'login'
                  ? 'Enter your credentials to access your workspace.'
                  : 'Enter your details to create your workspace account.'}
              </p>
            </div>

            <form
              className="auth-form"
              onSubmit={mode === 'login' ? handleLogin : handleSignup}
            >

              {/* Name field - signup only */}
              {mode === 'signup' && (
                <div className="auth-form-group">
                  <label htmlFor="auth-name">Full name</label>
                  <input
                    id="auth-name"
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    minLength={2}
                    maxLength={100}
                    autoComplete="name"
                    required
                  />
                </div>
              )}

              <div className="auth-form-group">
                <label htmlFor="auth-email">Email address</label>
                <input
                  id="auth-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="auth-form-group">
                <label htmlFor="auth-password">Password</label>

                <div className="auth-password-wrapper">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder={
                      mode === 'signup'
                        ? 'Minimum 8 characters'
                        : 'Enter your password'
                    }
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    minLength={mode === 'signup' ? 8 : undefined}
                    maxLength={128}
                    autoComplete={
                      mode === 'login'
                        ? 'current-password'
                        : 'new-password'
                    }
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              {/* Confirm password - signup only */}
              {mode === 'signup' && (
                <div className="auth-form-group">
                  <label htmlFor="auth-confirm-password">
                    Confirm password
                  </label>

                  <input
                    id="auth-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />
                </div>
              )}

              {error && (
                <div className="auth-error" role="alert">
                  {error}
                </div>
              )}

              {success && (
                <div className="auth-success" role="status">
                  {success} Redirecting to sign in...
                </div>
              )}

              <button
                type="submit"
                className="auth-submit"
                disabled={loading || Boolean(success)}
              >
                {loading
                  ? mode === 'login'
                    ? 'Signing in...'
                    : 'Creating account...'
                  : mode === 'login'
                    ? 'Sign In'
                    : 'Create Account'}

                {!loading && <span>→</span>}
              </button>

            </form>

            <div className="auth-switch-text">
              {mode === 'login'
                ? "Don't have an account?"
                : 'Already have an account?'}

              <button
                type="button"
                className="auth-switch-button"
                onClick={() =>
                  switchMode(mode === 'login' ? 'signup' : 'login')
                }
              >
                {mode === 'login' ? 'Create account' : 'Sign in'}
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}

export default AuthPage
