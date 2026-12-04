
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from rag import ask_constitution, retrieve_context
from courtroom.workflow import courtroom_graph
from courtroom.utils import CourtroomRateLimitError

app = FastAPI(title="Indian Constitution RAG Chatbot")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class Question(BaseModel):
    question: str


class CourtroomRequest(BaseModel):
    case_description: str = Field(min_length=1)
    evidence: list[str] = Field(default_factory=list)


@app.get("/")
def home():
    return {"message": "Constitution RAG API is running!"}


@app.post("/ask")
def ask_question(request: Question):
    answer = ask_constitution(request.question)
    return {"question": request.question, "answer": answer}


@app.post("/courtroom/run")
def run_courtroom(request: CourtroomRequest):
    legal_context = retrieve_context(request.case_description)
    initial_state = {
        "case_description": request.case_description,
        "evidence": request.evidence,
        "legal_context": legal_context,
        "defense_arguments": [],
        "prosecution_arguments": [],
        "debate_history": [],
        "defense_count": 0,
        "prosecution_count": 0,
        "next_speaker": "defense",
        "judge_opinion": "",
    }

    try:
        result = courtroom_graph.invoke(initial_state)
    except CourtroomRateLimitError as exc:
        raise HTTPException(status_code=429, detail=str(exc)) from exc

    return {
        "case_description": request.case_description,
        "evidence": request.evidence,
        "defense_arguments": result["defense_arguments"],
        "prosecution_arguments": result["prosecution_arguments"],
        "debate_history": result["debate_history"],
        "judge_opinion": result["judge_opinion"],
    }

