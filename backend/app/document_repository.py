
from sqlalchemy import text
from sqlalchemy.orm import Session


def save_document(
    db: Session,
    user_id: str,
    filename: str,
    file_type: str,
    file_size_bytes: int,
    chunks: list[str],
    embeddings
):
    try:
        # Insert document metadata
        document_result = db.execute(
            text("""
                INSERT INTO documents (
                    user_id,
                    filename,
                    file_type,
                    file_size_bytes,
                    total_chunks
                )
                VALUES (
                CAST(:user_id AS UUID),
                    :filename,
                    :file_type,
                    :file_size_bytes,
                    :total_chunks
                )
                RETURNING id
            """),
            {
                "user_id": user_id,
                "filename": filename,
                "file_type": file_type,
                "file_size_bytes": file_size_bytes,
                "total_chunks": len(chunks)
            }
        )

        document_id = document_result.scalar_one()

        # Insert chunks and their embeddings
        for index, chunk in enumerate(chunks):
            embedding_string = "[" + ",".join(
                str(float(value)) for value in embeddings[index]
            ) + "]"

            db.execute(
                text("""
                    INSERT INTO document_chunks (
                        document_id,
                        chunk_index,
                        content,
                        embedding
                    )
                    VALUES (
                        :document_id,
                        :chunk_index,
                        :content,
                        CAST(:embedding AS vector)
                    )
                """),
                {
                    "document_id": document_id,
                    "chunk_index": index,
                    "content": chunk,
                    "embedding": embedding_string
                }
            )

        db.commit()

        return str(document_id)

    except Exception:
        db.rollback()
        raise

