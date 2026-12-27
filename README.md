# NexusAI – Agentic Knowledge Intelligence Platform

NexusAI is a learning-focused, resume-oriented project for building a multi-user knowledge assistant using Retrieval-Augmented Generation (RAG), LangChain, and LangGraph.

## Project goals
- Upload and process documents.
- Search document content using embeddings and vector similarity.
- Answer questions with evidence and source citations.
- Use LangGraph to orchestrate retrieval, answer generation, evaluation, and retries.
- Provide a web interface and API.
- Measure retrieval quality, answer quality, latency, and token usage.
- Deploy a public demo using free tiers where practical.

## Planned technology stack
- Frontend: React + TypeScript
- Backend: Python + FastAPI
- AI orchestration: LangChain + LangGraph
- Embeddings: Sentence Transformers / Hugging Face
- Database: PostgreSQL + pgvector
- Background jobs: Redis + Celery (later milestone)
- Evaluation and tracing: RAGAS + LangSmith (optional/free allowances to be checked)
- Packaging and CI: Docker + GitHub Actions

The stack is a plan, not a claim that every component is already implemented. We will introduce components incrementally and verify current compatibility before installation.

## Development principles
1. Prefer free and locally runnable tools initially.
2. Do not add paid services or paid compute without explicitly reviewing the cost first.
3. Build one working milestone at a time.
4. Explain concepts before using them.
5. Keep secrets in environment variables; never commit `.env`.
6. Record completed work and the next exact action in `docs/PROGRESS.md`.

## Current status
Project documentation initialized. No application code has been implemented yet.

## Documentation
- [Project overview](docs/PROJECT_OVERVIEW.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Learning roadmap](docs/LEARNING_ROADMAP.md)
- [Progress tracker](docs/PROGRESS.md)
- [Session notes](docs/SESSION_NOTES.md)
- [Technical decisions](docs/TECHNICAL_DECISIONS.md)
