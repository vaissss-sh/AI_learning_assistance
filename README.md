# AI Learning Assistant

A personalized curriculum planner featuring a FastAPI backend, a Retrieval-Augmented Generation (RAG) roadmap chat assistant, and a modern Vite + React frontend dashboard.

Built for the Get Set Skilled AI Engineering Intern assignment.

## 🚀 Quick Access Links

- **Frontend Application**: [http://localhost:5173/](http://localhost:5173/) (Vite + React Dev Server)
- **Backend API Server**: [http://127.0.0.1:8000/](http://127.0.0.1:8000/) (FastAPI App)
- **Interactive Swagger Docs**: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs) (OpenAPI Specs)

## Architecture overview

```
app/
  main.py               FastAPI app, router registration, global error handlers
  config.py             Reads settings from environment variables
  models/
    schemas.py           Pydantic request/response models for all 3 endpoints
  routers/
    roadmap.py            POST /roadmap
    project.py             POST /project
    chat.py                 POST /chat  (RAG)
  services/
    llm_service.py       Groq wrapper: structured JSON output, parsing, retries
    rag_service.py       Chunking, embedding, FAISS index build + retrieval
    storage.py            In-memory roadmap store + per-roadmap chat history
  utils/
    exceptions.py         Custom exceptions mapped to clean HTTP responses
    logger.py              Shared logger config
tests/
  test_api.py             Validation + routing tests (no live LLM key needed)
```

**Request flow for `/roadmap`:** payload is validated by Pydantic → prompt is built →
Groq is called with `response_format={"type": "json_object"}` → response is parsed and
retried on malformed JSON → roadmap is stored in memory → a FAISS index is built from
the roadmap and cached against its `roadmap_id`.

**Request flow for `/chat` (the RAG part):** the roadmap is split into small documents
(one "overview" chunk plus one chunk per task, further split by
`RecursiveCharacterTextSplitter` at 400 chars / 40 overlap) → embedded with
`sentence-transformers/all-MiniLM-L6-v2` (local, free, no extra API dependency) → stored
in a FAISS index. On each chat message, the query is embedded and the top-4 most
similar chunks are retrieved and passed to the LLM alongside the last few turns of
conversation history, rather than dumping the entire roadmap into context every time.

### Why chunk by task, not just embed the whole roadmap as one blob

A learner's question ("can I learn Docker before PostgreSQL?") usually only concerns
one or two tasks. Chunking at the task level means retrieval pulls back just the
relevant task(s) plus the overview, keeping the prompt small and the answer grounded
in the right part of the roadmap instead of the model having to skim everything.

## Setup instructions

```bash
cd ai-learning-assistant
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# then edit .env and add your GROQ_API_KEY (https://console.groq.com/keys)

uvicorn app.main:app --reload
```

The API will be live at `http://127.0.0.1:8000`, with interactive docs at
`http://127.0.0.1:8000/docs`.

Run tests (these don't need a real Groq key - they only check validation and routing):

```bash
pytest
```

## Assumptions made

- **Storage is in-memory**, not a database. The assignment didn't require persistence
  across restarts, and `RoadmapStore` is written as a small repository class so it can
  be swapped for Postgres/Redis later without touching the routers.
- **`/project` accepts either `roadmap_id` OR (`goal_title` + `skills`)**, matching both
  request shapes shown in the spec. This is enforced with a Pydantic `model_validator`
  rather than manual `if` checks in the route.
- **The FAISS index lives in memory per `roadmap_id`**, rebuilt on each `/roadmap` call
  and not persisted to disk. For a 48-hour scope this was the right tradeoff over
  wiring up a persistent vector DB; `rag_service.build_index` is the one place that
  would change if that became a requirement.
- **Authentication was skipped** since the spec marks it as an optional bonus.
- **`weekly_hours`** is capped at 80 as a basic sanity bound (nobody has 80+ study
  hours a week) rather than left fully open-ended.

## AI tools / frameworks used

- **Groq** (Llama 3.3 70B) as the LLM, called via the official `groq` Python SDK using
  `response_format={"type": "json_object"}` for structured output.
- **LangChain** (`RecursiveCharacterTextSplitter`, `HuggingFaceEmbeddings`,
  community FAISS wrapper) for the RAG pipeline.
- **sentence-transformers** (`all-MiniLM-L6-v2`) for local embeddings, so retrieval
  doesn't depend on a second paid API.
- Claude was used as a coding assistant to scaffold the project structure and draft
  the initial version of each file, which was then reviewed and adjusted (error
  handling, chunking strategy, validation rules) rather than used unedited.

## Prompt design decisions

- Every prompt explicitly states the exact JSON shape expected and says "no extra
  text, no markdown fences" - this is what actually stops Groq from wrapping output
  in ` ```json ` blocks in practice, and `llm_service._extract_json` still strips
  fences/leading text defensively in case that happens anyway.
- The roadmap prompt caps tasks/subtasks to a range (4-8 tasks, 2-5 subtasks each)
  so the output stays a predictable size instead of ranging from 2 tasks to 40.
- The chat prompt is told to say when the roadmap context doesn't cover something,
  instead of inventing an answer - this matters more than usual here since the
  chat's whole job is to stay grounded in *this specific* roadmap.
- `follow_up_questions` is asked for as part of the same JSON object (not a second
  call) to keep latency and cost down, and the prompt asks for questions that follow
  from the specific conversation rather than generic ones.

## Product thinking feature: conversation history

`/chat` keeps a short rolling history (last 6 turns) per `roadmap_id` in
`RoadmapStore`, and includes it in every prompt. Without this, a learner asking
"what about the second one?" right after a previous answer would get a response with
no idea what "the second one" refers to. This was picked over the other options in
the spec because it directly affects whether the RAG chat feels usable in a real
multi-turn conversation, which is the core deliverable of the assignment.

## Error handling

- **Malformed/invalid request bodies** → `422` with Pydantic's field-level details.
- **Malformed LLM JSON response** → retried up to 2 times, then a clean `502` if it still fails.
- **LLM response schema mismatch (Pydantic validation fails)** → caught by a global `ValidationError` handler, returning a `502 Bad Gateway` detailing the exact model validation failures instead of generic 500s.
- **Defensive parsing & coercion** → routers handle common variations in LLM response structures defensively (e.g., converting lists of strings into `Subtask` objects, mapping aliases like `project_title` -> `title`, and standardizing literal values like `"easy"` -> `"Beginner"`).
- **Missing `GROQ_API_KEY`** → `500` with an explicit message instead of a raw SDK traceback.
- **Unknown `roadmap_id`** on `/project`, `/chat`, or `/interview-questions` → `404`.
- **Anything unexpected** → caught by a top-level handler and logged, returning a generic `500` instead of leaking a stack trace to the client.

## Approximate time spent
1 hour building 
4 hours debugging
