
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="NexusAI",
    description="Agentic Knowledge Intelligence Platform",
    version="0.1.0"
)

# Allow our React frontend to communicate with this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Welcome to NexusAI!",
        "status": "running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "NexusAI"
    }


@app.get("/api/dashboard")
def dashboard():
    return {
        "application": "NexusAI",
        "message": "Backend connected successfully!",
        "statistics": {
            "documents_indexed": 0,
            "questions_asked": 0,
            "sources_available": 0
        }
    }
