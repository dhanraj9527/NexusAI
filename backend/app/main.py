import fitz
from io import BytesIO
from docx import Document
from fastapi import FastAPI, File, HTTPException, UploadFile, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy import text
from app.database import SessionLocal
from app.document_repository import save_document
from app.chunking import chunk_text
from app.embedding_service import EmbeddingService
from app.auth import router as auth_router
from app.auth import get_current_user
from app.retrieval_service import search_similar_chunks
from uuid import UUID
from app.llm_service import LLMService
from datetime import datetime

MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB
ALLOWED_EXTENSIONS = {".txt", ".pdf", ".docx"}


class SearchRequest(BaseModel):
    question: str = Field(min_length=3, max_length=2000)
    document_id: str | None = None
    top_k: int = Field(default=5, ge=1, le=10)


class ChatRequest(BaseModel):
    question: str = Field(min_length=3, max_length=2000)
    conversation_id: UUID
    document_id: UUID | None = None
    top_k: int = Field(default=5, ge=1, le=10)


app = FastAPI(
    title="NexusAI",
    description="Agentic Knowledge Intelligence Platform",
    version="0.1.0",
)

app.include_router(auth_router)

# Initialize the embedding service lazily.
embedding_service = None


def get_embedding_service():
    global embedding_service

    if embedding_service is None:
        embedding_service = EmbeddingService()

    return embedding_service


llm_service = None


def get_llm_service():
    global llm_service

    if llm_service is None:
        llm_service = LLMService()

    return llm_service


# Allow our React frontend to communicate with this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://nexusai.dhanrajshelke03.workers.dev",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Welcome to NexusAI!",
        "status": "running",
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "NexusAI",
    }




@app.get("/api/dashboard")
def dashboard(
    current_user: dict = Depends(get_current_user)
):
    db = SessionLocal()

    try:
        user_id = current_user["id"]

        # 1. Total documents uploaded by the user
        documents_indexed = db.execute(
            text("""
                SELECT COUNT(*)
                FROM documents
                WHERE user_id = CAST(:user_id AS UUID)
            """),
            {"user_id": user_id}
        ).scalar_one()

        # 2. Total questions asked by the user
        questions_asked = db.execute(
            text("""
                SELECT COUNT(*)
                FROM messages m
                JOIN conversations c
                    ON c.id = m.conversation_id
                WHERE c.user_id = CAST(:user_id AS UUID)
                  AND m.role = 'user'
            """),
            {"user_id": user_id}
        ).scalar_one()

        # 3. Total indexed chunks across the user's documents
        sources_available = db.execute(
            text("""
                SELECT COALESCE(SUM(total_chunks), 0)
                FROM documents
                WHERE user_id = CAST(:user_id AS UUID)
            """),
            {"user_id": user_id}
        ).scalar_one()

        return {
            "application": "NexusAI",
            "message": "Dashboard statistics retrieved successfully!",
            "statistics": {
                "documents_indexed": documents_indexed,
                "questions_asked": questions_asked,
                "sources_available": sources_available,
            },
        }

    finally:
        db.close()


@app.post("/api/documents/upload")
async def upload_document(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
):
    filename = file.filename or ""
    file_extension = filename.rsplit(".", 1)[-1].lower()

    if "." not in filename or f".{file_extension}" not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format. Allowed formats: TXT, PDF and DOCX.",
        )

    # Step 1: Read uploaded file
    content = await file.read(MAX_FILE_SIZE + 1)

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="File size exceeds the maximum allowed limit of 5 MB.",
        )

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty.",
        )

    # Validate PDF signature
    if file_extension == "pdf":
        if not content.startswith(b"%PDF-"):
            raise HTTPException(
                status_code=400,
                detail="Invalid PDF file. File content does not match PDF format.",
            )

    # Validate DOCX signature
    elif file_extension == "docx":
        if not content.startswith(b"PK"):
            raise HTTPException(
                status_code=400,
                detail="Invalid DOCX file. File content does not match DOCX format.",
            )

    page_count = None

    # Step 2: Extract text based on file extension
    try:
        if file_extension == "txt":
            extracted_text = content.decode("utf-8")

        elif file_extension == "docx":
            document = Document(BytesIO(content))

            paragraphs = []

            for paragraph in document.paragraphs:
                if paragraph.text.strip():
                    paragraphs.append(paragraph.text)

            for table in document.tables:
                for row in table.rows:
                    row_text = " | ".join(cell.text for cell in row.cells)
                    paragraphs.append(row_text)

            extracted_text = "\n".join(paragraphs)

        elif file_extension == "pdf":
            pdf_document = fitz.open(stream=content, filetype="pdf")
            page_count = len(pdf_document)

            pages = []

            for page in pdf_document:
                pages.append(page.get_text())

            extracted_text = "\n".join(pages)

            pdf_document.close()

    except Exception as exc:
        raise HTTPException(
            status_code=400,
            detail=(
                "Unable to process the uploaded document. "
                "File may be corrupted or invalid."
            ),
        ) from exc

    if not extracted_text.strip():
        raise HTTPException(
            status_code=400,
            detail="No readable text found in the uploaded document.",
        )

    # Step 3: Split extracted text into chunks
    chunks = chunk_text(
        text=extracted_text,
        chunk_size=1000,
        chunk_overlap=200,
    )

    # Step 4: Generate embeddings for the chunks
    service = get_embedding_service()
    embeddings = service.generate_embeddings(
        chunks, task_type="RETRIEVAL_DOCUMENT"
    )

    # Save document, chunks and embeddings in Neon
    db = SessionLocal()

    try:
        document_id = save_document(
            db=db,
            user_id=current_user["id"],
            filename=filename,
            file_type=file_extension,
            file_size_bytes=len(content),
            chunks=chunks,
            embeddings=embeddings
        )
    finally:
        db.close()

    # Step 5: Return processing summary
    return {
        "document_id": document_id,
        "filename": filename,
        "file_type": file_extension,
        "file_size_bytes": len(content),
        "page_count": page_count,
        "character_count": len(extracted_text),
        "chunk_count": len(chunks),
        "embedding_dimensions": int(embeddings.shape[1]),
        "message": "Document uploaded and processed successfully!",
    }

@app.get("/api/documents")
def get_my_documents(
    current_user: dict = Depends(get_current_user)
):
    db = SessionLocal()

    try:
        result = db.execute(
            text("""
                SELECT
                    id,
                    filename,
                    file_type,
                    file_size_bytes,
                    total_chunks,
                    created_at
                FROM documents
                WHERE user_id = CAST(:user_id AS UUID)
                ORDER BY created_at DESC
            """),
            {"user_id": current_user["id"]}
        )

        documents = result.mappings().all()

        return {
            "total_documents": len(documents),
            "documents": [
                {
                    "id": str(doc["id"]),
                    "filename": doc["filename"],
                    "file_type": doc["file_type"],
                    "file_size_bytes": doc["file_size_bytes"],
                    "total_chunks": doc["total_chunks"],
                    "created_at": doc["created_at"]
                }
                for doc in documents
            ]
        }

    finally:
        db.close()


@app.get("/api/documents/{document_id}")
def get_document_details(
    document_id: UUID,
    current_user: dict = Depends(get_current_user)
):
    db = SessionLocal()

    try:
        result = db.execute(
            text("""
                SELECT
                    id,
                    filename,
                    file_type,
                    file_size_bytes,
                    total_chunks,
                    created_at
                FROM documents
                WHERE id = CAST(:document_id AS UUID)
                  AND user_id = CAST(:user_id AS UUID)
            """),
            {
                "document_id": str(document_id),
                "user_id": current_user["id"],
            }
        )

        document = result.mappings().first()

        if not document:
            raise HTTPException(
                status_code=404,
                detail="Document not found."
            )

        return {
            "document": {
                "id": str(document["id"]),
                "filename": document["filename"],
                "file_type": document["file_type"],
                "file_size_bytes": document["file_size_bytes"],
                "total_chunks": document["total_chunks"],
                "created_at": document["created_at"],
            }
        }

    finally:
        db.close()


@app.post("/api/search")
def semantic_search(
    request: SearchRequest,
    current_user: dict = Depends(get_current_user)
):
    db = SessionLocal()

    try:
        service = get_embedding_service()

        query_embedding = service.generate_embeddings(
            [request.question]
        )[0]

        results = search_similar_chunks(
            db=db,
            user_id=current_user["id"],
            query_embedding=query_embedding,
            top_k=request.top_k,
            document_id=request.document_id
        )

        return {
            "question": request.question,
            "total_results": len(results),
            "results": [
                {
                    "document_id": str(result["document_id"]),
                    "filename": result["filename"],
                    "chunk_index": result["chunk_index"],
                    "content": result["content"],
                    "distance": float(result["distance"])
                }
                for result in results
            ]
        }

    finally:
        db.close()


@app.post("/api/chat")
def chat_with_documents(
    request: ChatRequest,
    current_user: dict = Depends(get_current_user)
):
    db = SessionLocal()

    try:
        # Step 1: Verify conversation ownership
        conversation = db.execute(
            text("""
                SELECT id
                FROM conversations
                WHERE id = CAST(:conversation_id AS UUID)
                  AND user_id = CAST(:user_id AS UUID)
            """),
            {
                "conversation_id": str(request.conversation_id),
                "user_id": current_user["id"],
            },
        ).fetchone()

        if not conversation:
            raise HTTPException(
                status_code=404,
                detail="Conversation not found",
            )

        # Step 2: Fetch previous conversation history
        history_result = db.execute(
            text("""
                SELECT role, content
                FROM messages
                WHERE conversation_id = CAST(:conversation_id AS UUID)
                ORDER BY created_at ASC, id ASC
            """),
            {
                "conversation_id": str(request.conversation_id),
            },
        ).fetchall()

        conversation_history = [
            {
                "role": message.role,
                "content": message.content,
            }
            for message in history_result
        ]

        # Step 3: Rewrite the question using conversation history
        llm = get_llm_service()

        search_query = llm.rewrite_search_query(
            question=request.question,
            conversation_history=conversation_history,
        )

        # Step 4: Generate embedding from rewritten query
        embedding_service = get_embedding_service()

        query_embedding = embedding_service.generate_embeddings(
            [search_query]
        )[0]

        # Step 5: Retrieve relevant document chunks
        retrieved_chunks = search_similar_chunks(
            db=db,
            user_id=current_user["id"],
            query_embedding=query_embedding,
            top_k=request.top_k,
            document_id=(
                str(request.document_id)
                if request.document_id else None
            )
        )

        # Step 6: Generate answer using original question,
        # retrieved chunks and conversation history
        answer = llm.generate_rag_answer(
            question=request.question,
            retrieved_chunks=retrieved_chunks,
            conversation_history=conversation_history,
        )

        # Step 7: Save user message
        user_message = db.execute(
            text("""
                INSERT INTO messages (
                    conversation_id,
                    role,
                    content
                )
                VALUES (
                    CAST(:conversation_id AS UUID),
                    'user',
                    :content
                )
                RETURNING id
            """),
            {
                "conversation_id": str(request.conversation_id),
                "content": request.question,
            },
        ).fetchone()

        # Step 8: Save assistant message
        assistant_message = db.execute(
            text("""
                INSERT INTO messages (
                    conversation_id,
                    role,
                    content
                )
                VALUES (
                    CAST(:conversation_id AS UUID),
                    'assistant',
                    :content
                )
                RETURNING id
            """),
            {
                "conversation_id": str(request.conversation_id),
                "content": answer,
            },
        ).fetchone()

        # Step 8.1: Generate title for the first message only
        if not history_result:
            try:
                conversation_title = llm.generate_conversation_title(
                    request.question
                )

                db.execute(
                    text("""
                        UPDATE conversations
                        SET title = :title
                        WHERE id = CAST(:conversation_id AS UUID)
                    """),
                    {
                        "title": conversation_title,
                        "conversation_id": str(request.conversation_id),
                    },
                )

            except Exception as title_error:
                print(
                    f"Conversation title generation failed: {title_error}"
                )

        # Step 9: Update conversation timestamp
        db.execute(
            text("""
                UPDATE conversations
                SET updated_at = NOW()
                WHERE id = CAST(:conversation_id AS UUID)
            """),
            {
                "conversation_id": str(request.conversation_id),
            },
        )

        db.commit()

        # Step 10: Return response
        return {
            "conversation_id": str(request.conversation_id),
            "question": request.question,
            "answer": answer,
            "user_message_id": str(user_message.id),
            "assistant_message_id": str(assistant_message.id),
            "total_sources": len(retrieved_chunks),
            "sources": [
                {
                    "document_id": str(chunk["document_id"]),
                    "filename": chunk["filename"],
                    "chunk_index": chunk["chunk_index"],
                    "distance": float(chunk["distance"])
                }
                for chunk in retrieved_chunks
            ]
        }

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()

@app.post("/api/conversations", status_code=201)
def create_conversation(
    current_user: dict = Depends(get_current_user)
):
    db = SessionLocal()

    try:
        result = db.execute(
            text("""
                INSERT INTO conversations (
                    user_id,
                    title
                )
                VALUES (
                    CAST(:user_id AS UUID),
                    :title
                )
                RETURNING
                    id,
                    title,
                    created_at,
                    updated_at
            """),
            {
                "user_id": current_user["id"],
                "title": "New conversation"
            }
        )

        conversation = result.mappings().one()

        db.commit()

        return {
            "message": "Conversation created successfully!",
            "conversation": {
                "id": str(conversation["id"]),
                "title": conversation["title"],
                "created_at": conversation["created_at"],
                "updated_at": conversation["updated_at"]
            }
        }

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()

@app.get("/api/conversations")
def get_conversations(
    current_user: dict = Depends(get_current_user)
):
    db = SessionLocal()

    try:
        result = db.execute(
            text("""
                SELECT
                    id,
                    title,
                    created_at,
                    updated_at
                FROM conversations
                WHERE user_id = CAST(:user_id AS UUID)
                ORDER BY updated_at DESC
            """),
            {
                "user_id": current_user["id"]
            }
        )

        conversations = result.mappings().all()

        return {
            "total_conversations": len(conversations),
            "conversations": [
                {
                    "id": str(conversation["id"]),
                    "title": conversation["title"],
                    "created_at": conversation["created_at"],
                    "updated_at": conversation["updated_at"]
                }
                for conversation in conversations
            ]
        }

    finally:
        db.close()

@app.get("/api/conversations/{conversation_id}/messages")
def get_conversation_messages(
    conversation_id: UUID,
    current_user: dict = Depends(get_current_user)
):
    db = SessionLocal()

    try:
        # Verify that the conversation belongs to the logged-in user
        conversation = db.execute(
            text("""
                SELECT id
                FROM conversations
                WHERE id = CAST(:conversation_id AS UUID)
                  AND user_id = CAST(:user_id AS UUID)
            """),
            {
                "conversation_id": str(conversation_id),
                "user_id": current_user["id"]
            }
        ).mappings().first()

        if not conversation:
            raise HTTPException(
                status_code=404,
                detail="Conversation not found."
            )

        # Retrieve messages
        result = db.execute(
            text("""
                SELECT
                    id,
                    role,
                    content,
                    created_at
                FROM messages
                WHERE conversation_id = CAST(:conversation_id AS UUID)
                ORDER BY created_at ASC,
                    CASE  WHEN role = 'user' THEN 0
                    WHEN role = 'assistant' THEN 1
                    ELSE 2 END ASC,
                        id ASC
            """),
            {
                "conversation_id": str(conversation_id)
            }
        )

        messages = result.mappings().all()

        return {
            "conversation_id": str(conversation_id),
            "total_messages": len(messages),
            "messages": [
                {
                    "id": str(message["id"]),
                    "role": message["role"],
                    "content": message["content"],
                    "created_at": message["created_at"]
                }
                for message in messages
            ]
        }

    finally:
        db.close()


@app.delete("/api/documents/{document_id}")
def delete_document(
    document_id: UUID,
    current_user: dict = Depends(get_current_user)
):
    db = SessionLocal()

    try:
        result = db.execute(
            text("""
                DELETE FROM documents
                WHERE id = CAST(:document_id AS UUID)
                  AND user_id = CAST(:user_id AS UUID)
                RETURNING id, filename
            """),
            {
                "document_id": str(document_id),
                "user_id": current_user["id"],
            }
        )

        deleted_document = result.mappings().first()

        if not deleted_document:
            raise HTTPException(
                status_code=404,
                detail="Document not found."
            )

        db.commit()

        return {
            "message": "Document deleted successfully.",
            "document_id": str(deleted_document["id"]),
            "filename": deleted_document["filename"],
        }

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()
