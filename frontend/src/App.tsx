
import { useEffect, useState } from 'react'
import { getDashboard } from './services/dashboardService'
import type { DashboardData } from './types/dashboard'
import './App.css'

function App() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadDashboard() {
      try {
        const data = await getDashboard()
        setDashboard(data)
      } catch (err) {
        setError('Unable to connect to NexusAI backend')
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [])

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">N</div>
          <div>
            <h2>NexusAI</h2>
            <span>Knowledge workspace</span>
          </div>
        </div>

        <p className="nav-heading">WORKSPACE</p>

        <nav className="navigation">
          <a className="nav-link active" href="#overview">Overview</a>
          <a className="nav-link" href="#documents">Documents</a>
          <a className="nav-link" href="#assistant">AI Assistant</a>
          <a className="nav-link" href="#settings">Settings</a>
        </nav>

        <div className="sidebar-footer">
          <span className="status-dot"></span>
          Local development environment
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <span>My Workspace / Overview</span>
          <span className="environment-label">LOCAL ENVIRONMENT</span>
        </header>

        <section className="welcome-section" id="overview">
          <p className="eyebrow">YOUR KNOWLEDGE WORKSPACE</p>
          <h1>Welcome to NexusAI</h1>
          <p>
            Your intelligent workspace for exploring,
            understanding and connecting knowledge.
          </p>
        </section>

        <section className="stats-grid">
          {loading && <p>Loading dashboard...</p>}

          {error && <p>{error}</p>}

          {dashboard && (
            <>
              <div className="stat-card">
                <p>Documents indexed</p>
                <h2>{dashboard.statistics.documents_indexed}</h2>
                <span>Documents in your knowledge base</span>
              </div>

              <div className="stat-card">
                <p>Questions asked</p>
                <h2>{dashboard.statistics.questions_asked}</h2>
                <span>Questions answered by NexusAI</span>
              </div>

              <div className="stat-card">
                <p>Sources available</p>
                <h2>{dashboard.statistics.sources_available}</h2>
                <span>Knowledge sources indexed</span>
              </div>
            </>
          )}
        </section>

        <section className="content-grid">
          <div className="panel" id="documents">
            <div className="panel-heading">
              <div>
                <h2>Recent Documents</h2>
                <p>Your recently added knowledge sources</p>
              </div>
            </div>

            <div className="empty-state">
              <div className="empty-icon">+</div>
              <h3>No documents yet</h3>
              <p>Your uploaded documents will appear here.</p>
            </div>
          </div>

          <div className="panel assistant-panel" id="assistant">
            <p className="eyebrow">AI POWERED KNOWLEDGE</p>
            <h2>Ask NexusAI</h2>
            <p>
              Get answers from your documents using
              retrieval-augmented generation.
            </p>

            <div className="assistant-placeholder">
              Your AI assistant will be available here.
            </div>
          </div>
        </section>

        <footer id="settings">
          NexusAI · Agentic Knowledge Intelligence Platform
        </footer>
      </main>
    </div>
  )
}

export default App
