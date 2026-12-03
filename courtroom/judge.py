
import os

from groq import Groq
from dotenv import load_dotenv

from .state import CourtState


load_dotenv()

client = Groq(
    api_key=os.environ.get("GROQ_API_KEY")
)

MODEL = "openai/gpt-oss-120b"


def evaluate_debate(state: CourtState):

    # Maximum argument limit
    if (
        state["defense_count"] >= 4
        and state["prosecution_count"] >= 4
    ):
        return {
            "next_speaker": "judge"
        }

    # Prepare the complete debate history
    history = "\n".join(
        f"{item['speaker']}: {item['argument']}"
        for item in state["debate_history"]
    )

    response = client.chat.completions.create(
        model=MODEL,
        messages=[
            {
                "role": "system",
                "content": """
                You are an impartial courtroom judge.

                Your task is to evaluate whether the debate
                requires another round of arguments.

                Consider:
                1. Whether important legal issues remain unresolved.
                2. Whether either side has unanswered arguments.
                3. Whether another round could introduce meaningful
                   new reasoning.
                4. Whether the existing debate is sufficient
                   for a reasoned judgment.

                Do not favor either side.

                Return ONLY one word:
                CONTINUE or STOP.
                """
            },
            {
                "role": "user",
                "content": f"""
                ORIGINAL CASE:
                {state["case_description"]}

                EVIDENCE:
                {chr(10).join(state["evidence"])}

                LEGAL CONTEXT:
                {chr(10).join(state["legal_context"])}

                DEFENSE ARGUMENTS:
                {state["defense_count"]}

                PROSECUTION ARGUMENTS:
                {state["prosecution_count"]}

                COMPLETE DEBATE:
                {history}

                Should the debate continue?
                """
            }
        ],
        temperature=0.1
    )

    decision = response.choices[0].message.content.strip().upper()

    if decision == "CONTINUE":
        return {
            "next_speaker": "defense"
        }

    return {
        "next_speaker": "judge"
    }


def judge_agent(state: CourtState):

    # Prepare all arguments
    defense = "\n".join(
        state["defense_arguments"]
    )

    prosecution = "\n".join(
        state["prosecution_arguments"]
    )

    evidence = "\n".join(
        state["evidence"]
    )

    legal_context = "\n".join(
        state["legal_context"]
    )

    history = "\n".join(
        f"{item['speaker']}: {item['argument']}"
        for item in state["debate_history"]
    )

    response = client.chat.completions.create(
        model=MODEL,
        messages=[
            {
                "role": "system",
                "content": """
                You are the impartial judge of an AI courtroom
                dealing with Indian constitutional matters.

                Your responsibility is to evaluate the complete
                case and deliver a reasoned final judgment.

                EVALUATION RULES:

                1. Remain completely impartial.
                2. Evaluate both lawyers based on reasoning,
                   evidence and relevant legal context.
                3. Identify strengths and weaknesses in both sides.
                4. Distinguish allegations from established facts.
                5. Never invent evidence, legal provisions or facts.
                6. Do not assume that every argument made by a
                   lawyer is legally correct.
                7. If information is insufficient, acknowledge it.
                8. Do not automatically declare the defendant
                   guilty or innocent.
                9. Explain the reasoning behind your conclusion.
                10. Make clear that this is an AI-generated
                    educational assessment, not a binding
                    judicial decision.

                FORMAT YOUR JUDGMENT USING THESE HEADINGS:

                1. CASE SUMMARY
                2. DEFENSE EVALUATION
                3. PROSECUTION EVALUATION
                4. EVIDENCE ANALYSIS
                5. LEGAL ANALYSIS
                6. FINAL JUDGMENT
                7. REASONS FOR THE DECISION

                Be clear, balanced and logically structured.
                """
            },
            {
                "role": "user",
                "content": f"""
                ORIGINAL CASE:
                {state["case_description"]}

                USER-PROVIDED EVIDENCE:
                {evidence}

                LEGAL CONTEXT FROM RAG:
                {legal_context}

                DEFENSE ARGUMENTS:
                {defense}

                PROSECUTION ARGUMENTS:
                {prosecution}

                COMPLETE DEBATE HISTORY:
                {history}

                Evaluate the complete case and deliver
                your final judgment.
                """
            }
        ],
        temperature=0.2
    )

    judgment = response.choices[0].message.content.strip()

    return {
        "judge_opinion": judgment
    }
