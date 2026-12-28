
from app.chunking import chunk_text
from app.embedding_service import EmbeddingService


# Step 1: Prepare sample document

sample_text = """
Retrieval-Augmented Generation is an AI architecture.

It combines information retrieval with Large Language Models.

Documents are divided into smaller chunks before generating embeddings.

These embeddings help retrieve relevant information when a user asks a question.

The retrieved context is then passed to an LLM to generate an answer.
""" * 10


# Step 2: Generate document chunks

chunks = chunk_text(
    text=sample_text,
    chunk_size=1000,
    chunk_overlap=200
)

print("\nDocument Processing Results")
print("---------------------------")
print("Total characters:", len(sample_text))
print("Total chunks:", len(chunks))


# Step 3: Initialize embedding service

embedding_service = EmbeddingService()


# Step 4: Generate embeddings for document chunks

embeddings = embedding_service.generate_embeddings(chunks)


# Step 5: Display embedding results

print("\nEmbedding Results")
print("-----------------")

print("Total chunks:", len(chunks))
print("Embedding matrix shape:", embeddings.shape)

for index, chunk in enumerate(chunks):

    print(f"\nChunk {index + 1}")
    print("Text:", chunk[:100])
    print("Vector dimensions:", len(embeddings[index]))
    print("First 5 values:", embeddings[index][:5])
