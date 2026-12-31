
import os
import numpy as np
from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv()

class EmbeddingService:

    def __init__(self):
        """
        Initialize the Gemini embedding service.
        """
       
        api_key = os.getenv("GEMINI_API_KEY")

        if not api_key:
            raise ValueError("GEMINI_API_KEY is not configured.")

        self.client = genai.Client(api_key=api_key)

        self.model_name = "gemini-embedding-001"
        self.output_dimensions = 768

        print("Gemini embedding service initialized successfully!")

    def generate_embeddings(self, texts, task_type="RETRIEVAL_QUERY"):
        """
        Generate embeddings using Gemini.

        RETRIEVAL_DOCUMENT: For document chunks.
        RETRIEVAL_QUERY: For user questions.
        """

        if not texts:
            raise ValueError("Text list cannot be empty.")

        response = self.client.models.embed_content(
            model=self.model_name,
            contents=texts,
            config=types.EmbedContentConfig(
                task_type=task_type,
                output_dimensionality=self.output_dimensions,
            ),
        )

        embeddings = np.array(
            [item.values for item in response.embeddings],
            dtype=np.float32,
        )

        return embeddings
