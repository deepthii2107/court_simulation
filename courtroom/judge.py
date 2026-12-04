
import os

from groq import Groq
from dotenv import load_dotenv

from .state import CourtState
from .utils import create_chat_completion, format_legal_context


load_dotenv()

client = Groq(
    api_key=os.environ.get("GROQ_API_KEY")
)

MODEL = "openai/gpt-oss-120b"
JUDGE_MAX_TOKENS = 800

JUDGE_SYSTEM_PROMPT = (
    "You are an impartial judge in an AI Indian constitutional courtroom.\n"
    "Evaluate ONLY the given case, evidence, legal context, and actual arguments presented.\n"
    "Strict Rules:\n"
    "- Never invent or assume arguments for either side. If a side presented no arguments, state that explicitly.\n"
    "- Evaluate strengths and weaknesses of the actual arguments presented, separating allegations from facts.\n"
    "- Distinguish provisions accurately: Article 22(1) covers communication of arrest grounds and legal counsel; Article 22(2) covers production before a magistrate within 24 hours excluding journey time.\n"
    "- Do not treat an arrest memo's silence as conclusive proof that grounds were never communicated.\n"
    "- Do not treat evidence as automatically inadmissible merely because detention was unlawful; briefly note the applicable Indian legal position.\n"
    "- Keep total output concise (150-220 words), using short paragraphs and bullet points only. No tables.\n"
    "- Conclude with a brief note that this is an AI educational assessment, not a binding judgment.\n"
    "Required structure:\n"
    "1. Case Summary\n"
    "2. Arguments Considered\n"
    "3. Constitutional and Legal Analysis\n"
    "4. Final Verdict"
)


def evaluate_debate(state: CourtState):

    round_count = state.get("round_count", 0) + 1

    if (
        round_count >= 3
        or state["defense_count"] >= 3
        or state["prosecution_count"] >= 3
    ):
        return {
            "round_count": round_count,
            "next_speaker": "judge"
        }

    return {
        "round_count": round_count,
        "next_speaker": "defense"
    }


def _format_debate_history(state: CourtState) -> str:
    """Format actual defense and prosecution arguments once in turn order."""
    defense_args = [
        arg.strip()
        for arg in state.get("defense_arguments", [])
        if isinstance(arg, str) and arg.strip()
    ]
    prosecution_args = [
        arg.strip()
        for arg in state.get("prosecution_arguments", [])
        if isinstance(arg, str) and arg.strip()
    ]

    status_notes = []
    if not defense_args:
        status_notes.append("Defense presented NO arguments.")
    if not prosecution_args:
        status_notes.append("Prosecution presented NO arguments.")

    debate_lines = []
    defense_turn = 0
    prosecution_turn = 0

    for item in state.get("debate_history", []):
        speaker = (item.get("speaker") or "").lower()
        argument = item.get("argument")
        if not isinstance(argument, str) or not argument.strip():
            continue
        argument = argument.strip()
        if speaker == "defense":
            defense_turn += 1
            label = f"Defense #{defense_turn}"
        elif speaker == "prosecution":
            prosecution_turn += 1
            label = f"Prosecution #{prosecution_turn}"
        else:
            label = speaker.title() or "Speaker"
        debate_lines.append(f"{label}: {argument}")

    if not debate_lines:
        for idx, arg in enumerate(defense_args, start=1):
            debate_lines.append(f"Defense #{idx}: {arg}")
        for idx, arg in enumerate(prosecution_args, start=1):
            debate_lines.append(f"Prosecution #{idx}: {arg}")

    header = f"Counts: Defense={len(defense_args)}, Prosecution={len(prosecution_args)}"
    if status_notes:
        header = f"{header}\n{' '.join(status_notes)}"

    body = "\n".join(debate_lines) if debate_lines else "No arguments presented."
    return f"{header}\n\n{body}"


def judge_agent(state: CourtState):

    case_description = state["case_description"].strip()
    evidence = "\n".join(
        f"- {item.strip()}" for item in state.get("evidence", []) if item and item.strip()
    ) or "None provided."

    legal_context = format_legal_context(
        state.get("legal_context", []),
        case_description=case_description,
        max_chars=1800,
    )
    debate = _format_debate_history(state)

    user_prompt = (
        f"CASE:\n{case_description}\n\n"
        f"EVIDENCE:\n{evidence}\n\n"
        f"LEGAL CONTEXT:\n{legal_context}\n\n"
        f"ACTUAL DEBATE ARGUMENTS:\n{debate}\n\n"
        "Deliver your 150-220 word structured judgment."
    )

    judgment = ""
    for token_budget in (JUDGE_MAX_TOKENS, 1100):
        response = create_chat_completion(
            client,
            model=MODEL,
            messages=[
                {
                    "role": "system",
                    "content": JUDGE_SYSTEM_PROMPT,
                },
                {
                    "role": "user",
                    "content": user_prompt,
                },
            ],
            temperature=0.2,
            max_completion_tokens=token_budget,
            reasoning_effort="low",
            include_reasoning=False,
        )
        judgment = (response.choices[0].message.content or "").strip()
        if judgment:
            break

    return {
        "judge_opinion": judgment
    }
