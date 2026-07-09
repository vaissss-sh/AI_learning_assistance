from fastapi import APIRouter

from app.models.schemas import ProjectRequest, ProjectResponse
from app.services import llm_service
from app.services.storage import store
from app.utils.exceptions import RoadmapNotFoundError
from app.utils.logger import get_logger

router = APIRouter()
logger = get_logger(__name__)

SYSTEM_PROMPT = """You are a project mentor for software engineering learners.
Given a learner's goal and current skill set, recommend exactly one hands-on \
project that reinforces those skills.

Respond with ONLY a JSON object in exactly this shape, no extra text, no markdown fences:
{
  "title": <string>,
  "difficulty": "Beginner" | "Intermediate" | "Advanced",
  "estimated_hours": <int>,
  "tech_stack": [<string>, ...],
  "features": [<string>, ...],
  "why_this_project": <string, one or two sentences>
}
"""


@router.post("/project", response_model=ProjectResponse)
def recommend_project(payload: ProjectRequest):
    if payload.roadmap_id:
        roadmap = store.get(payload.roadmap_id)
        if roadmap is None:
            raise RoadmapNotFoundError(payload.roadmap_id)
        goal_title, skills = roadmap.goal_title, roadmap.skills
    else:
        goal_title, skills = payload.goal_title, payload.skills

    user_prompt = f"Goal: {goal_title}\nSkills: {', '.join(skills)}"
    data = llm_service.call_llm_json(SYSTEM_PROMPT, user_prompt)

    # Defensive mapping of project details
    title = data.get("title") or data.get("project_title") or "Hands-on Project"
    
    difficulty = data.get("difficulty", "Intermediate")
    difficulty_str = str(difficulty).strip()
    if difficulty_str not in ["Beginner", "Intermediate", "Advanced"]:
        diff_lower = difficulty_str.lower()
        if "begin" in diff_lower or "easy" in diff_lower or "fresh" in diff_lower:
            difficulty_str = "Beginner"
        elif "adv" in diff_lower or "hard" in diff_lower or "expert" in diff_lower:
            difficulty_str = "Advanced"
        else:
            difficulty_str = "Intermediate"

    est_hours = data.get("estimated_hours", 20)
    try:
        est_hours = int(est_hours)
    except (TypeError, ValueError):
        est_hours = 20

    raw_tech = data.get("tech_stack", [])
    tech_stack = [str(t) for t in raw_tech] if isinstance(raw_tech, list) else []

    raw_features = data.get("features", [])
    features = [str(f) for f in raw_features] if isinstance(raw_features, list) else []

    why_this_project = data.get("why_this_project") or data.get("why") or ""

    logger.info(f"Recommended project '{title}' for goal '{goal_title}'")
    return ProjectResponse(
        title=str(title),
        difficulty=difficulty_str,
        estimated_hours=max(0, est_hours),
        tech_stack=tech_stack,
        features=features,
        why_this_project=str(why_this_project),
    )
