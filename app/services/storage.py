from threading import Lock
from typing import Dict, List, Optional

from app.models.schemas import RoadmapResponse


class RoadmapStore:
    """
    Keeps roadmaps and their chat history in memory.

    This is intentionally simple for the scope of this assignment - a real
    deployment would swap this for Postgres/Redis without touching the routers,
    since they only ever talk to this class.
    """

    def __init__(self):
        self._roadmaps: Dict[str, RoadmapResponse] = {}
        self._history: Dict[str, List[dict]] = {}
        self._lock = Lock()

    def save(self, roadmap: RoadmapResponse) -> None:
        with self._lock:
            self._roadmaps[roadmap.roadmap_id] = roadmap
            self._history.setdefault(roadmap.roadmap_id, [])

    def get(self, roadmap_id: str) -> Optional[RoadmapResponse]:
        return self._roadmaps.get(roadmap_id)

    def append_turn(self, roadmap_id: str, role: str, content: str) -> None:
        with self._lock:
            self._history.setdefault(roadmap_id, []).append({"role": role, "content": content})

    def get_history(self, roadmap_id: str, limit: int = 6) -> List[dict]:
        return self._history.get(roadmap_id, [])[-limit:]


store = RoadmapStore()
