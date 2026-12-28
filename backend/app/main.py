from io import BytesIO

import fitz
from docx import Document
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB
ALLOWED_EXTENSIONS = {".txt", ".pdf", ".docx"}

app = FastAPI(
    title="NexusAI",
    description="Agentic Knowledge Intelligence Platform",
    version="0.1.0",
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
        "status": "running",
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "NexusAI",
    }


@app.get("/api/dashboard")
def dashboard():
    return {
        "application": "NexusAI",
        "message": "Backend connected successfully!",
        "statistics": {
            "documents_indexed": 0,
            "questions_asked": 0,
            "sources_available": 0,
        },
    }


@app.post("/api/documents/upload")
async def upload_document(file: UploadFile = File(...)):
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
    
    page_count = 0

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
            detail="Unable to process the uploaded document. "
                   "File may be corrupted or invalid.",
        ) from exc

    if not extracted_text.strip():
        raise HTTPException(
            status_code=400,
            detail="No readable text found in the uploaded document.",
        )

    # Step 3: Return extracted content
    return {
        "filename": filename,
        "file_type": file_extension,
        "file_size_bytes": len(content),
        "page_count": page_count,
        "character_count": len(extracted_text),
        "message": "Document uploaded and processed successfully!",
        "extracted_text": extracted_text,
    }
