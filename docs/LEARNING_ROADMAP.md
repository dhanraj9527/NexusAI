# Learning Roadmap

Work through milestones in order. Do not mark a milestone complete until the feature runs and the learner can explain the main concepts.

## Milestone 0 – Project setup and documentation
- Create the Git repository and local project folder.
- Understand the folder structure and Git workflow.
- Keep this documentation updated.
**Exit criteria:** repository exists and documentation is committed.

## Milestone 1 – React and FastAPI foundations
- React components, JSX, props, state, events, and basic effects.
- TypeScript basics needed by the UI.
- FastAPI routes, request/response models, validation, and API docs.
- Build a small UI that calls a health-check endpoint.
**Exit criteria:** React frontend successfully calls FastAPI.

## Milestone 2 – LLM fundamentals
- Tokens, context windows, prompts, model parameters, structured outputs.
- Compare a local model option with a hosted option only after checking pricing and limits.
**Exit criteria:** a backend endpoint accepts a question and returns a model response.

## Milestone 3 – Document ingestion
- PDF/TXT loading, text extraction, metadata, chunking, overlap.
- Inspect and test chunk quality.
**Exit criteria:** upload a sample document and inspect extracted chunks.

## Milestone 4 – Embeddings and vector search
- Embeddings, cosine similarity, vector indexes, metadata filters.
- Start with a lightweight local embedding model.
- Add PostgreSQL + pgvector when the concepts are clear.
**Exit criteria:** semantic search returns relevant chunks from sample documents.

## Milestone 5 – Basic RAG
- Retrieval, context construction, grounded prompting, citations.
- Handle insufficient evidence.
**Exit criteria:** question-answering endpoint returns an answer with source references.

## Milestone 6 – Advanced RAG
- Query rewriting, hybrid search, reranking, retrieval tuning.
- Compare against a basic RAG baseline.
**Exit criteria:** evaluation shows measured differences between approaches.

## Milestone 7 – LangGraph
- State, nodes, edges, conditional edges, checkpointing, bounded retries.
- Build a retrieval → generation → evaluation workflow.
**Exit criteria:** graph handles a weak answer by retrying or returning insufficient evidence.

## Milestone 8 – Multi-user application
- Authentication, authorization, ownership, tenant-level retrieval filters.
- Test that users cannot access each other's documents.
**Exit criteria:** automated isolation tests pass.

## Milestone 9 – Background jobs and observability
- Add Redis + Celery only when synchronous ingestion becomes limiting.
- Add structured logs, tracing, LangSmith where appropriate, and RAGAS evaluation.
**Exit criteria:** ingestion jobs and evaluation results are observable.

## Milestone 10 – Production readiness and deployment
- Unit/integration tests, Docker, CI, environment configuration, health checks.
- Deploy using free tiers where possible; check current quotas and billing terms first.
**Exit criteria:** public demo or reproducible local demo, documented setup, and no exposed secrets.

## Suggested learning-time split
- 60% Python, LLMs, RAG, and AI engineering.
- 20% React and TypeScript.
- 20% backend engineering, testing, and deployment.

Adjust this split based on difficulty and progress.
