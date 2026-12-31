
import { useState } from 'react'
import { register } from '../services/authService'
import './Signup.css'

interface SignupProps {
  onBackToLogin: () => void
}

function Signup({ onBackToLogin }: SignupProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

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

      // Return to login after successful registration
      setTimeout(() => {
        onBackToLogin()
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
    <div className="signup-page">

      <div className="signup-background">
        <div className="signup-glow signup-glow-one"></div>
        <div className="signup-glow signup-glow-two"></div>
      </div>

      <div className="signup-container">

        {/* Branding section */}
        <div className="signup-branding">

          <div className="signup-brand">
            <div className="signup-logo">N</div>
            <span>NexusAI</span>
          </div>

          <div className="signup-brand-content">
            <span className="signup-tag">
              YOUR KNOWLEDGE WORKSPACE
            </span>

            <h1>
              Start building
              <br />
              <span>your knowledge hub.</span>
            </h1>

            <p>
              Create your account and bring your documents,
              knowledge and ideas together with AI.
            </p>

            <div className="signup-highlight">
              <span>✦</span>
              <div>
                <strong>One workspace. Endless possibilities.</strong>
                <p>Discover a smarter way to work with information.</p>
              </div>
            </div>
          </div>

          <div className="signup-brand-footer">
            NexusAI · Agentic Knowledge Intelligence Platform
          </div>

        </div>

        {/* Registration form */}
        <div className="signup-form-section">

          <form className="signup-card" onSubmit={handleSignup}>

            <div className="signup-mobile-brand">
              <div className="signup-logo">N</div>
              <span>NexusAI</span>
            </div>

            <div className="signup-heading">
              <span>GET STARTED</span>
              <h2>Create account</h2>
              <p>Enter your details to create your workspace account.</p>
            </div>

            <div className="signup-form-group">
              <label htmlFor="signup-name">Full name</label>
              <input
                id="signup-name"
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

            <div className="signup-form-group">
              <label htmlFor="signup-email">Email address</label>
              <input
                id="signup-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="signup-form-group">
              <label htmlFor="signup-password">Password</label>

              <div className="signup-password-wrapper">
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Minimum 8 characters"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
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

            <div className="signup-form-group">
              <label htmlFor="signup-confirm-password">
                Confirm password
              </label>

              <input
                id="signup-confirm-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>

            {error && (
              <div className="signup-error" role="alert">
                {error}
              </div>
            )}

            {success && (
              <div className="signup-success" role="status">
                {success} Redirecting to login...
              </div>
            )}

            <button
              type="submit"
              className="signup-submit"
              disabled={loading || Boolean(success)}
            >
              {loading ? 'Creating account...' : 'Create account'}
              {!loading && <span>→</span>}
            </button>

            <div className="signup-login-link">
              Already have an account?{' '}
              <button
                type="button"
                onClick={onBackToLogin}
              >
                Sign in
              </button>
            </div>

          </form>

        </div>

      </div>

    </div>
  )
}

export default Signup
