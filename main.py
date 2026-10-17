
from fastapi import FastAPI
from pydantic import BaseModel
from rag import ask_constitution

app = FastAPI(title="Indian Constitution RAG Chatbot")


class Question(BaseModel):
    question: str


@app.get("/")
def home():
    return {"message": "Constitution RAG API is running!"}


@app.post("/ask")
def ask_question(request: Question):
    answer = ask_constitution(request.question)
    return {"question": request.question, "answer": answer}
    