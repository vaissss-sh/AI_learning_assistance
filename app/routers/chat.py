from fastapi import APIRouter

from app.models.schemas import ChatRequest, ChatResponse
from app.services import llm_service, rag_service
from app.services.storage import store
from app.utils.exceptions import RoadmapNotFoundError
from app.utils.logger import get_logger

router = APIRouter()
logger = get_logger(__name__)

SYSTEM_PROMPT = """You are a learning assistant answering questions about a specific \
learning roadmap. Use only the provided roadmap context and conversation history to \
answer. If the context doesn't cover something, say so honestly instead of guessing.

Respond with ONLY a JSON object in exactly this shape, no extra text, no markdown fences:
{
  "response": <string>,
  "follow_up_questions": [<string>, <string>]
}

follow_up_questions should anticipate what the learner would naturally ask next, \
given their question and the roadmap context - not generic questions.
"""


@router.post("/chat", response_model=ChatResponse)
def chat(payload: ChatRequest):
    roadmap = store.get(payload.roadmap_id)
    if roadmap is None:
        raise RoadmapNotFoundError(payload.roadmap_id)

    context = rag_service.retrieve_context(payload.roadmap_id, payload.message)

    history = store.get_history(payload.roadmap_id)
    history_text = "\n".join(f"{turn['role']}: {turn['content']}" for turn in history) or "none"

    user_prompt = (
        f"Retrieved roadmap context:\n{context or 'no relevant context found'}\n\n"
        f"Conversation so far:\n{history_text}\n\n"
        f"User question: {payload.message}"
    )

    data = llm_service.call_llm_json(SYSTEM_PROMPT, user_prompt)

    # Defensive mapping of chat response
    response_text = data.get("response") or data.get("answer") or "No response from AI."
    
    raw_follow_ups = data.get("follow_up_questions") or data.get("follow_ups") or []
    follow_up_questions = [str(q) for q in raw_follow_ups] if isinstance(raw_follow_ups, list) else []

    store.append_turn(payload.roadmap_id, "user", payload.message)
    store.append_turn(payload.roadmap_id, "assistant", response_text)

    logger.info(f"Answered chat turn for roadmap {payload.roadmap_id}")
    return ChatResponse(
        response=str(response_text),
        follow_up_questions=follow_up_questions,
    )
