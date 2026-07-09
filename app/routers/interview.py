from typing import Optional
from fastapi import APIRouter

from app.models.schemas import InterviewQuestionsRequest, InterviewQuestionsResponse, QuestionItem
from app.services import llm_service, rag_service
from app.services.storage import store
from app.utils.exceptions import RoadmapNotFoundError
from app.utils.logger import get_logger

router = APIRouter()
logger = get_logger(__name__)

SYSTEM_PROMPT = """You are a technical interviewer for software engineering candidates.
Given a learner's roadmap context and their target topic, generate interview questions that assess their knowledge.

Respond with ONLY a JSON object in exactly this shape, no extra text, no markdown fences:
{
  "questions": [
    {
      "question": <string>,
      "difficulty": "Beginner" | "Intermediate" | "Advanced",
      "topics": [<string>, ...],
      "suggested_answer_outline": <string, one or two sentences>
    }
  ]
}
"""

@router.post("/interview-questions", response_model=InterviewQuestionsResponse)
def generate_interview_questions(payload: InterviewQuestionsRequest):
    roadmap = store.get(payload.roadmap_id)
    if roadmap is None:
        raise RoadmapNotFoundError(payload.roadmap_id)

    # Use RAG to retrieve relevant context
    query = payload.task_title or roadmap.goal_title
    context = rag_service.retrieve_context(payload.roadmap_id, query)

    user_prompt = (
        f"Goal/Topic: {query}\n"
        f"Generate exactly {payload.count} questions.\n\n"
        f"Roadmap Context:\n{context or 'No relevant context found'}\n"
    )

    data = llm_service.call_llm_json(SYSTEM_PROMPT, user_prompt)
    
    raw_questions = data.get("questions", [])
    if not isinstance(raw_questions, list):
        raw_questions = []

    questions = []
    for q in raw_questions:
        if not isinstance(q, dict):
            continue

        difficulty = q.get("difficulty", "Intermediate")
        difficulty_str = str(difficulty).strip()
        if difficulty_str not in ["Beginner", "Intermediate", "Advanced"]:
            diff_lower = difficulty_str.lower()
            if "begin" in diff_lower or "easy" in diff_lower:
                difficulty_str = "Beginner"
            elif "adv" in diff_lower or "hard" in diff_lower:
                difficulty_str = "Advanced"
            else:
                difficulty_str = "Intermediate"

        raw_topics = q.get("topics", [])
        topics = [str(tp) for tp in raw_topics] if isinstance(raw_topics, list) else []

        outline = q.get("suggested_answer_outline") or q.get("suggested_answer") or q.get("answer_outline") or ""

        questions.append(
            QuestionItem(
                question=str(q.get("question") or q.get("question_text") or "No question text provided."),
                difficulty=difficulty_str,
                topics=topics,
                suggested_answer_outline=str(outline),
            )
        )

    # Trim to expected count in case LLM deviated
    questions = questions[:payload.count]

    logger.info(f"Generated {len(questions)} interview questions for roadmap {payload.roadmap_id}")
    return InterviewQuestionsResponse(
        roadmap_id=payload.roadmap_id,
        questions=questions
    )
