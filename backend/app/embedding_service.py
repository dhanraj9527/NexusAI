
from sentence_transformers import SentenceTransformer


class EmbeddingService:

    def __init__(self):
        """
        Initialize the local embedding model.
        """
        print("Loading embedding model...")

        self.model = SentenceTransformer(
            "sentence-transformers/all-MiniLM-L6-v2",
            device="cpu"
        )

        print("Embedding model loaded successfully!")

    def generate_embeddings(self, texts):
        """
        Convert a list of text chunks into numerical vectors.
        """

        if not texts:
            raise ValueError("Text list cannot be empty.")

        embeddings = self.model.encode(
            texts,
            normalize_embeddings=True,
            show_progress_bar=True
        )

        return embeddings
