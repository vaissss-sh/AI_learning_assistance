from typing import Dict, List

from langchain.docstore.document import Document
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS

from app.config import settings
from app.models.schemas import RoadmapResponse
from app.utils.logger import get_logger

logger = get_logger(__name__)

# Loaded once per process - this is the slow part (downloads/loads the model
# on first use), so we pay that cost at startup rather than on every chat call.
_embeddings = HuggingFaceEmbeddings(model_name=settings.embedding_model)

# roadmap_id -> FAISS index. Rebuilt whenever a roadmap is (re)generated.
_indices: Dict[str, FAISS] = {}


def _roadmap_to_documents(roadmap: RoadmapResponse) -> List[Document]:
    """
    Turn a roadmap into retrievable text. We chunk at the task level rather than
    dumping the whole roadmap as one blob, so a question about "Docker" only
    pulls in the Docker task (and the overview) instead of the entire plan -
    that keeps the context sent to the LLM small and relevant.
    """
    documents = [
        Document(
            page_content=(
                f"Goal: {roadmap.goal_title}. "
                f"Total estimated hours: {roadmap.estimated_hours}. "
                f"Skills covered in this roadmap: {', '.join(roadmap.skills)}."
            ),
            metadata={"section": "overview"},
        )
    ]

    for task in roadmap.tasks:
        subtask_titles = ", ".join(s.title for s in task.subtasks) or "no subtasks listed"
        documents.append(
            Document(
                page_content=(
                    f"Task: {task.title}. Estimated hours: {task.estimated_hours}. "
                    f"Subtasks: {subtask_titles}."
                ),
                metadata={"section": task.title},
            )
        )

    return documents


def build_index(roadmap: RoadmapResponse) -> None:
    documents = _roadmap_to_documents(roadmap)

    # Chunk size is small on purpose: task descriptions are short, and smaller
    # chunks give more precise retrieval than splitting mid-sentence would.
    splitter = RecursiveCharacterTextSplitter(chunk_size=400, chunk_overlap=40)
    chunks = splitter.split_documents(documents)

    _indices[roadmap.roadmap_id] = FAISS.from_documents(chunks, _embeddings)
    logger.info(f"Built FAISS index for roadmap {roadmap.roadmap_id} ({len(chunks)} chunks)")


def retrieve_context(roadmap_id: str, query: str, k: int = 4) -> str:
    index = _indices.get(roadmap_id)
    if index is None:
        return ""
    results = index.similarity_search(query, k=k)
    return "\n".join(doc.page_content for doc in results)
