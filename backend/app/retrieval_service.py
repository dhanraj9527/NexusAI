
from sqlalchemy import text
from sqlalchemy.orm import Session


def search_similar_chunks(
    db: Session,
    user_id: str,
    query_embedding,
    max_distance: float = 0.75,
    top_k: int = 5,
    document_id: str | None = None,
):
    embedding_string = (
        "[" + ",".join(str(float(value)) for value in query_embedding) + "]"
    )

    query = text(
        """
        SELECT
            dc.id,
            dc.document_id,
            d.filename,
            dc.chunk_index,
            dc.content,
            dc.embedding <=> CAST(:query_embedding AS vector)
                AS distance
        FROM document_chunks dc
        JOIN documents d
            ON d.id = dc.document_id
        WHERE d.user_id = CAST(:user_id AS UUID)
          AND (
              CAST(:document_id AS UUID) IS NULL
              OR dc.document_id = CAST(:document_id AS UUID)
          )
          AND dc.embedding <=> CAST(:query_embedding AS vector)
              <= :max_distance
        ORDER BY distance ASC
        LIMIT :top_k
        """
    )

    params = {
        "query_embedding": embedding_string,
        "user_id": user_id,
        "document_id": document_id,
        "top_k": top_k,
        "max_distance": max_distance,
    }

    results = db.execute(query, params).mappings().all()

    return [dict(result) for result in results]
