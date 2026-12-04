import os

from groq import Groq
from langchain_chroma import Chroma
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_core.tools import tool

import pymupdf

embedding = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2"
)

vector_db = Chroma(
    collection_name="constitution_pages",
    embedding_function=embedding,
    persist_directory="./constitution_db"
)

print("Loaded existing ChromaDB!")
print("Chunks stored:", vector_db._collection.count())

from dotenv import load_dotenv
load_dotenv()
client = Groq(api_key=os.environ.get("GROQ_API_KEY"))


@tool
def search_constitution(query: str) -> str:
    """
    Search the Indian Constitution database for relevant
    Articles, provisions and constitutional information.

    Use this tool whenever you need evidence from the
    Indian Constitution to support or challenge an argument.
    Returns relevant passages with their source page numbers.
    """

    # Step 1: Search ChromaDB for relevant passages
    matches = vector_db.similarity_search_with_score(
        query,
        k=5
    )

    # Step 2: Filter weak matches
    threshold = 1.3

    results = [
        (doc, distance)
        for doc, distance in matches
        if distance < threshold
    ]

    # Step 3: Handle cases where nothing relevant is found
    if not results:
        return "No sufficiently relevant constitutional passages found."

    # Step 4: Prepare the retrieved evidence
    evidence = []

    for doc, distance in results:
        page = doc.metadata.get("page", "Unknown")

        evidence.append(
            f"Source page: {page}\n"
            f"Distance: {distance:.3f}\n"
            f"Passage: {doc.page_content}"
        )

    # Step 5: Return the evidence
    return "\n\n".join(evidence)

def retrieve_context(question):

    matches = vector_db.similarity_search_with_score(
        question,
        k=3
    )

    threshold = 1.3

    results = [
        (doc, distance)
        for doc, distance in matches
        if distance < threshold
    ]

    if not results:
        return []

    context = []

    for doc, distance in results:
        context.append({
            "content": doc.page_content,
            "page": doc.metadata.get("page"),
            "distance": float(distance)
        })

    return context


def ask_constitution(question):
    # Step 1: Retrieve the 3 closest chunks with their distances
    print("QUESTION:", question)
    matches = vector_db.similarity_search_with_score(
        question,
        k=3
    )
    for doc, distance in matches:
        print(f"\nCandidate distance: {distance:.3f}")
        print(f"Page: {doc.metadata['page']}")
        print(doc.page_content[:400])
    # Step 2: Filter out weak matches
    threshold = 1.3

    results = [
        (doc, distance)
        for doc, distance in matches
        if distance < threshold
    ]

    # Step 4: If no relevant chunks remain, don't call Groq
    if not results:
        return (
            "I couldn't find sufficiently relevant information "
            "in the Constitution passages to answer that question."
        )

    # Step 5: Combine the retrieved passages
    context = "\n\n".join(
        doc.page_content for doc, distance in results
    )

    # Step 6: Ask Groq to answer using the retrieved context
    response = client.chat.completions.create(
        model="openai/gpt-oss-120b",
        messages=[
            {
                "role": "system",
                "content": (
                    "Answer using only the provided Indian "
                    "Constitution passages. If they don't contain "
                    "enough information, say so. Do not invent "
                    "legal information."
                )
            },
            {
                "role": "user",
                "content": (
                    f"Constitution passages:\n{context}\n\n"
                    f"Question: {question}"
                )
            }
        ]
    )

    return response.choices[0].message.content

if __name__ == "__main__":
    question = "What is the capital of France?"
    answer = ask_constitution(question)
    print("\nAnswer:", answer)
