def route_after_defense(state):

    return "prosecution"
def route_after_prosecution(state):

    return "evaluate"

def route_after_evaluation(state):

    if state["next_speaker"] == "defense":
        return "defense"

    return "final_judgment"