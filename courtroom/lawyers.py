import os

from groq import Groq
from dotenv import load_dotenv

from .state import CourtState


load_dotenv()

client = Groq(
    api_key=os.environ.get("GROQ_API_KEY")
)

MODEL = "openai/gpt-oss-120b"


def generate_argument(role, objective, state):

    # Prepare the case information
    case = state["case_description"]

    evidence = "\n".join(state["evidence"])

    legal_context = "\n".join(state["legal_context"])

    # Prepare the previous debate
    history = "\n".join(
        f"{item['speaker']}: {item['argument']}"
        for item in state["debate_history"]
    )

    # System prompt defines the lawyer's role
    system_prompt = f"""
    You are an experienced Indian constitutional lawyer
    representing the {role}.

    Your objective:
    {objective}

    RULES:
    1. Generate exactly ONE argument per turn.
    2. Carefully examine the original case and evidence.
    3. Consider all previous arguments.
    4. Do not repeat arguments already presented.
    5. Do not invent facts, evidence, Articles or legal provisions.
    6. Use the provided legal context where relevant.
    7. Distinguish user-provided allegations from established facts.
    8. If the available information does not support another
       meaningful argument, acknowledge that rather than
       manufacturing one.
    9. Present a clear, logical and legally grounded argument.
    10. Do not deliver a final judgment.

    Return only your argument.
    """

    # Send the request to Groq
    response = client.chat.completions.create(
        model=MODEL,
        messages=[
            {
                "role": "system",
                "content": system_prompt
            },
            {
                "role": "user",
                "content": f"""
                ORIGINAL CASE:
                {case}

                EVIDENCE:
                {evidence}

                LEGAL CONTEXT FROM RAG:
                {legal_context}

                PREVIOUS DEBATE:
                {history}

                Generate your next argument.
                """
            }
        ],
        temperature=0.4
    )

    return response.choices[0].message.content.strip()


def defense_lawyer(state: CourtState):

    argument = generate_argument(
        role="defense lawyer",
        objective="""
        Defend the accused.

        Examine the evidence for weaknesses,
        challenge unsupported allegations,
        identify favorable facts and legal protections,
        and respond to the prosecution's arguments.
        """,
        state=state
    )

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
        Argue against the accused.

        Examine the evidence supporting the allegations,
        challenge weaknesses in the defense arguments,
        highlight relevant facts and legal provisions,
        and present arguments supporting the prosecution.
        """,
        state=state
    )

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

