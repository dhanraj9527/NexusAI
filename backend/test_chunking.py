from app.chunking import chunk_text

sample_text = """
Retrieval-Augmented Generation is an AI architecture.

It combines information retrieval with Large Language Models.

Documents are divided into smaller chunks before generating embeddings.

These embeddings help retrieve relevant information when a user asks a question.

The retrieved context is then passed to an LLM to generate an answer.
""" * 10

chunks = chunk_text(
    text=sample_text,
    chunk_size=1000,
    chunk_overlap=200
)

print("Total characters:", len(sample_text))
print("Total chunks:", len(chunks))

for index, chunk in enumerate(chunks, start=1):
    print(f"\nChunk {index}")
    print("Characters:", len(chunk))
    print("Content:", chunk[:50])

try:
    chunk_text("Hello NexusAI", chunk_size=1000, chunk_overlap=100)
except ValueError as error:
    print("\nValidation error:", error)