import json
import re

from groq import Groq

from app.config import settings
from app.utils.exceptions import LLMGenerationError, LLMNotConfiguredError
from app.utils.logger import get_logger

logger = get_logger(__name__)

_client = None


def _get_client() -> Groq:
    global _client
    if not settings.groq_api_key:
        raise LLMNotConfiguredError()
    if _client is None:
        _client = Groq(api_key=settings.groq_api_key)
    return _client


def _extract_json(text: str) -> dict:
    """
    Groq's json_object mode almost always returns clean JSON, but we still guard
    against stray markdown fences or trailing commentary before/after the object,
    since that's the most common way "structured" LLM output breaks in practice.
    """
    text = text.strip()
    text = re.sub(r"^```(json)?", "", text).strip()
    text = re.sub(r"```$", "", text).strip()

    try:
        return json.loads(text)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", text, re.DOTALL)
        if not match:
            raise
        return json.loads(match.group(0))


def call_llm_json(system_prompt: str, user_prompt: str, max_retries: int = 2) -> dict:
    client = _get_client()
    last_error: Exception | None = None

    for attempt in range(max_retries + 1):
        try:
            completion = client.chat.completions.create(
                model=settings.groq_model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                temperature=0.4,
                response_format={"type": "json_object"},
            )
            raw = completion.choices[0].message.content
            return _extract_json(raw)
        except json.JSONDecodeError as exc:
            last_error = exc
            logger.warning(f"Attempt {attempt + 1}: model returned malformed JSON, retrying")
        except Exception as exc:  # network errors, rate limits, etc.
            last_error = exc
            logger.warning(f"Attempt {attempt + 1}: LLM call failed - {exc}")

    raise LLMGenerationError(str(last_error))
