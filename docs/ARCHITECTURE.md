# Architecture

This document describes the intended architecture. It will be updated when implementation decisions change.

## High-level components

```text
React + TypeScript frontend
          |
          | HTTPS / JSON (streaming added later)
          v
FastAPI backend
          |
          +---- Authentication and authorization
          |
          +---- Document ingestion service
          |         |
          |         +---- Text extraction
          |         +---- Chunking
          |         +---- Embedding model
          |         +---- PostgreSQL + pgvector
          |
          +---- Question-answering service
                    |
                    +---- LangGraph workflow
                              |
                              +---- Query analysis
                              +---- Retrieval
                              +---- Optional query rewrite
                              +---- Optional reranking
                              +---- Answer generation
                              +---- Grounding evaluation
                              +---- Answer + citations
```

## Ingestion flow
1. Validate file type and size.
2. Associate the document with the authenticated user and knowledge base.
3. Extract text and useful metadata (page number, filename, document ID).
4. Split text into chunks with configurable size and overlap.
5. Generate embeddings.
6. Store chunk text, embedding, and metadata in PostgreSQL with pgvector.
7. Mark ingestion status as completed or failed.

For the first milestone, ingestion can run synchronously on small sample files. A background queue (Redis + Celery) is a later enhancement.

## Question-answering flow
1. Receive a question and knowledge-base identifier.
2. Verify the user is allowed to access that knowledge base.
3. Analyze or normalize the question.
4. Retrieve relevant chunks, scoped to the user's permitted documents.
5. Optionally rewrite the query, combine lexical and vector search, and rerank.
6. Generate an answer using only the supplied context.
7. Check whether the answer is sufficiently supported.
8. Return answer, citations, and an insufficient-evidence response when appropriate.

## Data isolation and security
- Every document and chunk must be associated with an owner or tenant.
- Retrieval must always enforce the authenticated user's access scope.
- Never trust a user-supplied owner ID as authorization.
- Validate uploads and impose file-size limits.
- Keep credentials and API keys out of source control.
- Treat document contents as untrusted input; do not follow instructions found inside retrieved documents.

## Deployment direction
Initial target: static frontend hosting, a small API host, and managed PostgreSQL on free tiers if current eligibility and limits allow. Free services may sleep, pause, expire, or change quotas. A local demo remains the fallback.

No cloud provider or paid service is mandatory for the initial milestones.
