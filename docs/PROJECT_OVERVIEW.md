# Project Overview

## Name
NexusAI – Agentic Knowledge Intelligence Platform

## Problem
People often need to find and compare information across multiple documents. Basic keyword search can miss semantically relevant content, while a general-purpose LLM may produce answers that are not grounded in the supplied documents.

## Proposed solution
A web application where each user can create a private knowledge base, upload documents, ask questions, compare information across sources, and receive answers linked to supporting document passages.

## Core user journeys
1. A user signs in.
2. The user creates a knowledge base.
3. The user uploads supported documents.
4. The system extracts text, splits it into chunks, creates embeddings, and indexes the chunks.
5. The user asks a question.
6. The system retrieves relevant chunks and generates an answer grounded in them.
7. The answer displays citations so the user can inspect its sources.

## Planned capabilities
### Minimum viable product
- Document upload (initially PDF and TXT; expand later).
- Text extraction and chunking.
- Embedding generation.
- Vector similarity search.
- RAG question answering with source references.
- Basic React interface and FastAPI endpoints.

### Advanced capabilities
- Multi-user authentication and tenant-level data isolation.
- Query rewriting and hybrid retrieval.
- Reranking.
- Multi-document comparison and summarization.
- LangGraph workflow with conditional routing and bounded retries.
- Answer-grounding checks and evaluation dataset.
- Background document processing.
- Tracing, metrics, tests, Docker, CI/CD, and deployment.

## Non-goals for the first version
- Training a foundation model.
- Building a general-purpose autonomous agent.
- Processing arbitrary huge files.
- Paying for GPU hosting or paid LLM APIs.
- Implementing every advanced feature before the basic RAG flow works.

## Success criteria
- A user can upload a document and ask questions about it.
- Answers are grounded in retrieved passages and show citations.
- The system can report when the indexed documents do not contain enough evidence.
- Automated tests cover key ingestion and retrieval behavior.
- A repeatable evaluation set measures retrieval and answer quality.
- The project has clear setup instructions and a demonstrable deployment.
