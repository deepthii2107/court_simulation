
import pymupdf
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_chroma import Chroma

# 1. Load the Constitution PDF
doc = pymupdf.open("constitution.pdf")
print("PDF loaded:", len(doc), "pages")

# 2. Extract text while preserving page numbers
documents = []

for page_number, page in enumerate(doc, start=1):
    text = page.get_text("text").strip()

    if text:
        documents.append(
            Document(
                page_content=text,
                metadata={"page": page_number}
            )
        )

# 3. Split the pages into chunks
splitter = RecursiveCharacterTextSplitter(
    chunk_size=1500,
    chunk_overlap=200
)

splits = splitter.split_documents(documents)
print("Chunks created:", len(splits))

# 4. Load the embedding model
embedding = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2"
)

# 5. Remove the old collection if it exists
try:
    existing_db = Chroma(
        collection_name="constitution_pages",
        embedding_function=embedding,
        persist_directory="./constitution_db"
    )
    existing_db.delete_collection()
except Exception:
    pass

# 6. Create a fresh database
vector_db = Chroma.from_documents(
    documents=splits,
    embedding=embedding,
    collection_name="constitution_pages",
    persist_directory="./constitution_db",
    collection_metadata={"hnsw:space": "l2"}
)

print("ChromaDB created successfully!")
print("Chunks stored:", vector_db._collection.count())

