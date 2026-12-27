# Technical Decisions

Record important decisions and their reasons. Revisit them when evidence suggests a change.

## Decision 001 – React + TypeScript frontend
**Status:** Planned

**Decision:** Use React with TypeScript for the web interface.

**Reason:** Learn React incrementally while building a useful AI application. Keep frontend scope focused on components, props, state, effects, forms, and API integration initially.

## Decision 002 – Python + FastAPI backend
**Status:** Planned

**Decision:** Use Python and FastAPI for backend APIs.

**Reason:** Python has a strong AI ecosystem, and FastAPI provides typed request/response validation and interactive API documentation.

## Decision 003 – Local-first model and embeddings
**Status:** Planned

**Decision:** Start with lightweight local embeddings and a locally runnable LLM where practical.

**Reason:** Avoid unexpected API and GPU charges. Model choice will depend on laptop memory and measured performance.

## Decision 004 – PostgreSQL + pgvector
**Status:** Planned

**Decision:** Use PostgreSQL for application data and pgvector for vector search when the project reaches the persistence milestone.

**Reason:** Learn relational data modeling and vector retrieval without operating separate databases initially.

## Decision 005 – Add infrastructure only when needed
**Status:** Accepted

**Decision:** Introduce Redis, Celery, LangSmith, RAGAS, and cloud deployment in later milestones.

**Reason:** Keep the first working version understandable and manageable on a laptop with 8 GB RAM.

## Decision 006 – Free-first deployment
**Status:** Accepted

**Decision:** Prefer free tiers and local demonstrations. Check current limits, sleep/pause behavior, expiry, and billing requirements before deployment.

**Reason:** Avoid unexpected costs. No paid service should be enabled without explicit review.
