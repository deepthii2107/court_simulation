import os
import textwrap

from groq import Groq
from dotenv import load_dotenv

from .state import CourtState
from .utils import create_chat_completion, format_legal_context


load_dotenv()

client = Groq(
    api_key=os.environ.get("GROQ_API_KEY")
)

MODEL = "openai/gpt-oss-120b"
LAWYER_MAX_TOKENS = 450


def _clean_complete_argument(text: str, finish_reason: str | None) -> str:
    """Trim whitespace and drop an incomplete trailing fragment if truncated."""
    cleaned = text.strip()
    if not cleaned:
        return ""
    if finish_reason == "length" and cleaned[-1] not in ".!?":
        last_end = max(cleaned.rfind("."), cleaned.rfind("!"), cleaned.rfind("?"))
        if last_end != -1:
            cleaned = cleaned[: last_end + 1].strip()
    return cleaned


def generate_argument(role, objective, state):

    case = state["case_description"].strip()
    evidence = "\n".join(
        f"- {item.strip()}" for item in state.get("evidence", []) if item and item.strip()
    ) or "None provided."

    legal_context = format_legal_context(
        state.get("legal_context", []),
        case_description=case,
        max_chars=1400,
    )

    history = "\n".join(
        f"{item['speaker'].title()}: {item['argument'].strip()}"
        for item in state["debate_history"]
        if isinstance(item.get("argument"), str) and item["argument"].strip()
    ) or "None yet."

    system_prompt = textwrap.dedent(f"""
        You are an Indian constitutional lawyer representing the {role}.
        Objective: {textwrap.dedent(objective).strip()}

        Strict Rules:
        - Length: 25 to 45 words, maximum 2-3 complete sentences.
        - Make ONE distinct legal point per turn; do not repeat earlier points.
        - Ground your point directly in the case evidence and accurate constitutional Articles (e.g., distinguish Article 22(1) grounds of arrest from Article 22(2) 24-hour magistrate production).
        - Never invent facts, evidence, or provisions; distinguish allegations from facts.
        - Always end with a complete sentence. Return only your argument text.
    """).strip()

    user_prompt = (
        f"CASE:\n{case}\n\n"
        f"EVIDENCE:\n{evidence}\n\n"
        f"LEGAL CONTEXT:\n{legal_context}\n\n"
        f"PRIOR ARGUMENTS:\n{history}\n\n"
        "Write your next 25-45 word argument (2-3 complete sentences)."
    )

    for token_budget in (LAWYER_MAX_TOKENS, 650):
        response = create_chat_completion(
            client,
            model=MODEL,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            temperature=0.3,
            max_completion_tokens=token_budget,
            reasoning_effort="low",
            include_reasoning=False,
        )
        choice = response.choices[0]
        argument = _clean_complete_argument(
            choice.message.content or "",
            getattr(choice, "finish_reason", None),
        )
        if argument:
            return argument

    return ""


def defense_lawyer(state: CourtState):

    argument = generate_argument(
        role="defense lawyer",
        objective="""
        Defend the accused by exposing gaps in the evidence, challenging unsupported allegations, invoking relevant constitutional protections, and rebutting prosecution points.
        """,
        state=state
    )

    if not argument:
        return {
            "next_speaker": "prosecution"
        }

    return {
        "defense_arguments": state["defense_arguments"] + [argument],

        "defense_count": state["defense_count"] + 1,

        "debate_history": state["debate_history"] + [
            {
                "speaker": "defense",
                "argument": argument
            }
        ],

        "next_speaker": "prosecution"
    }




def prosecution_lawyer(state: CourtState):

    argument = generate_argument(
        role="prosecution lawyer",
        objective="""
        Argue against the accused using the evidence, challenge defense weaknesses, and apply relevant constitutional limits or legal standards.
        """,
        state=state
    )

    if not argument:
        return {
            "next_speaker": "judge"
        }

    return {
        "prosecution_arguments": state["prosecution_arguments"] + [argument],

        "prosecution_count": state["prosecution_count"] + 1,

        "debate_history": state["debate_history"] + [
            {
                "speaker": "prosecution",
                "argument": argument
            }
        ],

        "next_speaker": "judge"
    }

