import uuid

from fastapi import APIRouter

from app.models.schemas import RoadmapRequest, RoadmapResponse, Task, Subtask, Resource
from app.services import llm_service, rag_service
from app.services.storage import store
from app.utils.logger import get_logger

router = APIRouter()
logger = get_logger(__name__)

SYSTEM_PROMPT = """You are a curriculum designer for software engineering learners.
Given a learner's goal, experience level, known skills, learning style, and weekly \
time budget, produce a structured learning roadmap.

Respond with ONLY a JSON object in exactly this shape, no extra text, no markdown fences:
{
  "estimated_hours": <int>,
  "skills": [<string>, ...],
  "tasks": [
    {
      "title": <string>,
      "estimated_hours": <int>,
      "subtasks": [{"title": <string>}, ...],
      "resources": [{"title": <string>, "url": <string>, "type": "video" | "article" | "documentation" | "book" | "tutorial" | "course"}]
    }
  ]
}

Rules:
- Produce 4 to 8 tasks, each with 2 to 5 subtasks.
- Order tasks from foundational to advanced.
- Task estimated_hours should roughly sum to the overall estimated_hours.
- Do not turn skills the learner already knows into standalone tasks, unless the \
task is clearly about deepening or applying that skill.
- Keep task and subtask titles short and concrete (e.g. "Routing", not "Learn about routing").
- For each task, recommend 1 to 3 relevant learning resources with realistic URLs (e.g. official documentation, tutorials).
"""


@router.post("/roadmap", response_model=RoadmapResponse)
def generate_roadmap(payload: RoadmapRequest):
    user_prompt = (
        f"Goal: {payload.goal_title}\n"
        f"Experience: {payload.experience}\n"
        f"Known skills: {', '.join(payload.known_skills) or 'none'}\n"
        f"Learning style: {payload.learning_style}\n"
        f"Weekly hours available: {payload.weekly_hours}"
    )

    data = llm_service.call_llm_json(SYSTEM_PROMPT, user_prompt)

    # Defensive parsing of tasks list
    raw_tasks = data.get("tasks", [])
    if not isinstance(raw_tasks, list):
        raw_tasks = []

    tasks = []
    for t in raw_tasks:
        if not isinstance(t, dict):
            continue

        # Parse subtasks (handle list of strings or list of dicts)
        raw_subtasks = t.get("subtasks", [])
        subtasks = []
        if isinstance(raw_subtasks, list):
            for s in raw_subtasks:
                if isinstance(s, str):
                    subtasks.append(Subtask(title=s))
                elif isinstance(s, dict) and "title" in s:
                    subtasks.append(Subtask(title=str(s["title"])))

        # Parse resources and validate/map resource type
        raw_resources = t.get("resources", [])
        resources = []
        valid_types = {"video", "article", "documentation", "book", "tutorial", "course"}
        if isinstance(raw_resources, list):
            for r in raw_resources:
                if isinstance(r, dict) and "title" in r and "url" in r:
                    r_type = str(r.get("type", "article")).lower()
                    if r_type not in valid_types:
                        # Try to map common variations
                        if "doc" in r_type:
                            r_type = "documentation"
                        elif "vid" in r_type or "youtube" in r_type:
                            r_type = "video"
                        elif "read" in r_type or "link" in r_type:
                            r_type = "article"
                        else:
                            r_type = "article"
                    resources.append(
                        Resource(
                            title=str(r["title"]),
                            url=str(r["url"]),
                            type=r_type
                        )
                    )

        # Parse estimated hours safely
        est_hours = t.get("estimated_hours", 0)
        try:
            est_hours = int(est_hours)
        except (TypeError, ValueError):
            est_hours = 0

        tasks.append(
            Task(
                title=str(t.get("title", "Unnamed Task")),
                estimated_hours=max(0, est_hours),
                subtasks=subtasks,
                resources=resources,
            )
        )

    # Parse estimated hours and skills from data
    est_hours_total = data.get("estimated_hours", 0)
    try:
        est_hours_total = int(est_hours_total)
    except (TypeError, ValueError):
        est_hours_total = 0

    raw_skills = data.get("skills", [])
    skills = [str(sk) for sk in raw_skills] if isinstance(raw_skills, list) else []

    roadmap = RoadmapResponse(
        roadmap_id=str(uuid.uuid4()),
        goal_title=payload.goal_title,
        estimated_hours=max(0, est_hours_total),
        skills=skills,
        tasks=tasks,
    )

    store.save(roadmap)
    rag_service.build_index(roadmap)

    logger.info(f"Generated roadmap {roadmap.roadmap_id} for goal '{payload.goal_title}'")
    return roadmap
