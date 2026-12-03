from langgraph.graph import StateGraph, END

from .state import CourtState

from .lawyers import (
    defense_lawyer,
    prosecution_lawyer
)

from .judge import (
    evaluate_debate,
    judge_agent
)

from .router import (
    route_after_defense,
    route_after_prosecution,
    route_after_evaluation
)

workflow = StateGraph(CourtState)

workflow.add_node("defense", defense_lawyer)

workflow.add_node("prosecution", prosecution_lawyer)

workflow.add_node("evaluate", evaluate_debate)

workflow.add_node("final_judgment", judge_agent)

workflow.add_conditional_edges(
    "defense",
    route_after_defense,
    {
        "prosecution": "prosecution"
    }
)

workflow.add_conditional_edges(
    "prosecution",
    route_after_prosecution,
    {
        "evaluate": "evaluate"
    }
)

workflow.add_conditional_edges(
    "evaluate",
    route_after_evaluation,
    {
        "defense": "defense",
        "final_judgment": "final_judgment"
    }
)


workflow.set_entry_point("defense")

workflow.add_edge("final_judgment", END)

courtroom_graph = workflow.compile()
