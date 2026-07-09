from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import ValidationError

from app.routers import chat, interview, project, roadmap
from app.utils.exceptions import AppError
from app.utils.logger import get_logger

logger = get_logger(__name__)

app = FastAPI(
    title="AI Learning Assistant",
    description=(
        "Generates personalized learning roadmaps, recommends projects, and answers "
        "roadmap-specific questions through a RAG-backed chat endpoint."
    ),
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(roadmap.router, tags=["Roadmap"])
app.include_router(project.router, tags=["Project"])
app.include_router(chat.router, tags=["Chat"])
app.include_router(interview.router, tags=["Interview"])


@app.exception_handler(AppError)
async def app_error_handler(request: Request, exc: AppError):
    logger.error(f"{request.url.path} -> {exc.message}")
    return JSONResponse(status_code=exc.status_code, content={"error": exc.message})


@app.exception_handler(RequestValidationError)
async def validation_error_handler(request: Request, exc: RequestValidationError):
    raw_errors = exc.errors()
    logger.warning(f"{request.url.path} -> validation error: {raw_errors}")
    
    # Sanitize errors to ensure they are JSON serializable
    # In Pydantic v2, custom validation errors may contain the raw Python exception object under the 'ctx' key, which is not JSON-serializable.
    sanitized_errors = []
    for err in raw_errors:
        err_copy = dict(err)
        if "ctx" in err_copy:
            ctx_copy = dict(err_copy["ctx"])
            if "error" in ctx_copy and isinstance(ctx_copy["error"], Exception):
                ctx_copy["error"] = str(ctx_copy["error"])
            err_copy["ctx"] = ctx_copy
        sanitized_errors.append(err_copy)

    return JSONResponse(
        status_code=422,
        content={"error": "Request validation failed", "details": sanitized_errors},
    )


@app.exception_handler(ValidationError)
async def pydantic_validation_error_handler(request: Request, exc: ValidationError):
    logger.exception(f"Schema validation failed for LLM response at {request.url.path}")
    
    # Clean validation errors for response JSON serialization
    sanitized_errors = []
    for err in exc.errors():
        err_copy = dict(err)
        if "ctx" in err_copy:
            ctx_copy = dict(err_copy["ctx"])
            if "error" in ctx_copy and isinstance(ctx_copy["error"], Exception):
                ctx_copy["error"] = str(ctx_copy["error"])
            err_copy["ctx"] = ctx_copy
        sanitized_errors.append(err_copy)

    return JSONResponse(
        status_code=502,
        content={
            "error": "The AI model returned a response that did not match the expected schema.",
            "details": sanitized_errors,
        },
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    logger.exception(f"Unhandled error at {request.url.path}")
    return JSONResponse(status_code=500, content={"error": "Something went wrong on our end."})


@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "ok"}
