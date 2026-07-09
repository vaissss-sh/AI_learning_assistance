class AppError(Exception):
    """Base class for errors we want turned into clean JSON responses instead of 500s."""

    def __init__(self, message: str, status_code: int = 400):
        self.message = message
        self.status_code = status_code
        super().__init__(message)


class RoadmapNotFoundError(AppError):
    def __init__(self, roadmap_id: str):
        super().__init__(f"No roadmap found with id '{roadmap_id}'.", status_code=404)


class LLMGenerationError(AppError):
    def __init__(self, detail: str):
        super().__init__(
            f"The AI model failed to produce a usable response after retries: {detail}",
            status_code=502,
        )


class LLMNotConfiguredError(AppError):
    def __init__(self):
        super().__init__(
            "GROQ_API_KEY is not set. Add it to your .env file before calling this endpoint.",
            status_code=500,
        )
