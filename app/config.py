import os
from dotenv import load_dotenv

load_dotenv()


class Settings:
    groq_api_key: str = os.getenv("GROQ_API_KEY", "")
    groq_model: str = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
    embedding_model: str = os.getenv("EMBEDDING_MODEL", "sentence-transformers/all-MiniLM-L6-v2")
    log_level: str = os.getenv("LOG_LEVEL", "INFO")

    def __init__(self):
        if not self.groq_api_key:
            # We don't crash on import so the app can still boot for /health checks
            # and so tests can run without a real key, but every LLM call will fail
            # loudly with a clear error instead of a silent 401 deep in a library.
            pass


settings = Settings()
