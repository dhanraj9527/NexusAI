
import { useEffect, useState } from 'react'
import { getDashboard } from './services/dashboardService'
import { getAccessToken } from './services/authService'
import type { DashboardData } from './types/dashboard'
import { getDocuments, deleteDocument,uploadDocument } from './services/documentService'
import type { Document } from './types/dashboard'
import Assistant from './pages/Assistant'
import AuthPage from './pages/AuthPage'
import './App.css'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => Boolean(getAccessToken())
  )
  const [dashboard, setDashboard] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)  
  const [documents, setDocuments] = useState<Document[]>([])
  const [documentsLoading, setDocumentsLoading] = useState(true)
  const [documentsError, setDocumentsError] = useState('')
  const [deletingDocumentId, setDeletingDocumentId] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [uploadSuccess, setUploadSuccess] = useState('')
  const [activePage, setActivePage] = useState<'overview' | 'assistant'>('overview')

  useEffect(() => {
    function handleSessionExpired() {
      setIsAuthenticated(false)
    }

    window.addEventListener('auth:unauthorized', handleSessionExpired)

    return () => {
      window.removeEventListener('auth:unauthorized', handleSessionExpired)
    }
  }, [])

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false)
      return
    }
    async function loadDashboard() {
      try {
        const data = await getDashboard()
        console.log('Dashboard API Response:', data)
        setDashboard(data)
      } catch (err) {
        setError('Unable to connect to NexusAI backend')
      } finally {
        setLoading(false)
      }
    }

    async function loadDocuments() {
      try {
        const data = await getDocuments()
        setDocuments(data.documents)
      } catch (err) {
        setDocumentsError(
          err instanceof Error ? err.message : 'Unable to load documents'
        )
      } finally {
        setDocumentsLoading(false)
      }
    }

      loadDashboard()
      loadDocuments()
  }, [isAuthenticated])

  if (!isAuthenticated) {
    return <AuthPage />
  }

  async function handleDeleteDocument(documentId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this document?",
    );

    if (!confirmed) return;

    try {
      setDeletingDocumentId(documentId);
      setDeleteError("");

      await deleteDocument(documentId);

      setDocuments((previous) =>
        previous.filter((doc) => doc.id !== documentId),
      );
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : "Unable to delete document",
      );
    } finally {
      setDeletingDocumentId(null);
    }
  }

  async function handleUploadDocument(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    try {
      setUploading(true);
      setUploadError("");
      setUploadSuccess("");

      await uploadDocument(file);

      const data = await getDocuments();
      setDocuments(data.documents);

      setUploadSuccess(`${file.name} uploaded successfully!`);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Unable to upload document",
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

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
          <button
            className={`nav-link ${activePage === "overview" ? "active" : ""}`}
            onClick={() => setActivePage("overview")}
          >
            Overview
          </button>

          <button
            className={`nav-link ${activePage === "assistant" ? "active" : ""}`}
            onClick={() => setActivePage("assistant")}
          >
            AI Assistant
          </button>
        </nav>

        <div className="sidebar-footer">
          <span className="status-dot"></span>
          Local development environment
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <span>
            My Workspace /{" "}
            {activePage === "overview" ? "Overview" : "AI Assistant"}
          </span>
        </header>

        {activePage === "overview" ? (
          <>
            <section className="welcome-section" id="overview">
              <p className="eyebrow">YOUR KNOWLEDGE WORKSPACE</p>
              <h1>Welcome to NexusAI</h1>
              <p>
                Your intelligent workspace for exploring, understanding and
                connecting knowledge.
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

                  <label className="upload-button">
                    {uploading ? "Uploading..." : "+ Add Document"}

                    <input
                      type="file"
                      accept=".pdf,.docx,.txt"
                      onChange={handleUploadDocument}
                      disabled={uploading}
                      hidden
                    />
                  </label>
                </div>

                {uploadError && (
                  <p style={{ color: "#dc2626" }}>{uploadError}</p>
                )}

                {uploadSuccess && (
                  <p style={{ color: "#16a34a" }}>{uploadSuccess}</p>
                )}

                {documentsLoading && <p>Loading documents...</p>}

                {documentsError && <p>{documentsError}</p>}

                {!documentsLoading &&
                  !documentsError &&
                  documents.length === 0 && (
                    <div className="empty-state">
                      <div className="empty-icon">+</div>
                      <h3>No documents yet</h3>
                      <p>Your uploaded documents will appear here.</p>
                    </div>
                  )}

                {deleteError && (
                  <p style={{ color: "red" }}>{deleteError}</p>
                )}

                {documents.map((doc) => (
                  <div className="document-item" key={doc.id}>
                    <div>
                      <h3>{doc.filename}</h3>
                      <p>
                        {doc.file_type} · {doc.total_chunks} chunks
                      </p>
                    </div>

                    <button
                      onClick={() => handleDeleteDocument(doc.id)}
                      disabled={deletingDocumentId === doc.id}
                    >
                      {deletingDocumentId === doc.id
                        ? "Deleting..."
                        : "Delete"}
                    </button>
                  </div>
                ))}
              </div>

              <div className="panel assistant-panel" id="assistant">
                <p className="eyebrow">AI POWERED KNOWLEDGE</p>
                <h2>Ask NexusAI</h2>
                <p>
                  Get answers from your documents using retrieval-augmented
                  generation.
                </p>

                <div className="assistant-placeholder">
                  <div className="assistant-ready">
                    <div className="assistant-ready-icon">
                      ✦
                    </div>

                    <div>
                      <h3>Your AI assistant is ready</h3>
                      <p>
                        Start a conversation and explore insights from your documents.
                      </p>
                    </div>
                  </div>

                  <button
                    className="assistant-open-button"
                    onClick={() => setActivePage('assistant')}
                  >
                    Open AI Assistant
                    <span>→</span>
                  </button>
                </div>
              </div>
            </section>

            <footer id="settings">
              NexusAI · Agentic Knowledge Intelligence Platform
            </footer>
          </>
        ) : (
          <section>
            <Assistant />
          </section>
        )}
      </main>
    </div>
  );
}

export default App
