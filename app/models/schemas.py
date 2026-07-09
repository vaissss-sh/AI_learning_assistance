from typing import List, Literal, Optional

from pydantic import BaseModel, Field, field_validator, model_validator


# ---------- /roadmap ----------

class RoadmapRequest(BaseModel):
    goal_title: str = Field(..., min_length=2, max_length=100)
    experience: Literal["Less than 1 year", "1-2 years", "2-4 years", "4+ years"]
    known_skills: List[str] = Field(default_factory=list)
    learning_style: Literal["Project Based", "Theory First", "Balanced"]
    weekly_hours: int = Field(..., gt=0, le=80)

    @field_validator("known_skills")
    @classmethod
    def clean_skills(cls, skills: List[str]) -> List[str]:
        # dedupe while preserving order, drop blanks
        seen = []
        for skill in skills:
            skill = skill.strip()
            if skill and skill not in seen:
                seen.append(skill)
        return seen


class Subtask(BaseModel):
    title: str


class Resource(BaseModel):
    title: str
    url: str
    type: Literal["video", "article", "documentation", "book", "tutorial", "course"]


class Task(BaseModel):
    title: str
    estimated_hours: int = Field(ge=0)
    subtasks: List[Subtask] = Field(default_factory=list)
    resources: List[Resource] = Field(default_factory=list)


class RoadmapResponse(BaseModel):
    roadmap_id: str
    goal_title: str
    estimated_hours: int
    skills: List[str]
    tasks: List[Task]


# ---------- /project ----------

class ProjectRequest(BaseModel):
    roadmap_id: Optional[str] = None
    goal_title: Optional[str] = None
    skills: Optional[List[str]] = None

    @model_validator(mode="after")
    def require_roadmap_or_goal(self):
        has_roadmap = bool(self.roadmap_id)
        has_goal = bool(self.goal_title) and bool(self.skills)
        if not has_roadmap and not has_goal:
            raise ValueError(
                "Provide either 'roadmap_id', or both 'goal_title' and 'skills'."
            )
        return self


class ProjectResponse(BaseModel):
    title: str
    difficulty: Literal["Beginner", "Intermediate", "Advanced"]
    estimated_hours: int
    tech_stack: List[str]
    features: List[str]
    why_this_project: str


# ---------- /chat ----------

class ChatRequest(BaseModel):
    roadmap_id: str
    message: str = Field(..., min_length=1, max_length=1000)


class ChatResponse(BaseModel):
    response: str
    follow_up_questions: List[str] = Field(default_factory=list)


# ---------- /interview-questions ----------

class InterviewQuestionsRequest(BaseModel):
    roadmap_id: str
    task_title: Optional[str] = None
    count: Optional[int] = Field(default=3, ge=1, le=10)


class QuestionItem(BaseModel):
    question: str
    difficulty: Literal["Beginner", "Intermediate", "Advanced"]
    topics: List[str]
    suggested_answer_outline: str


class InterviewQuestionsResponse(BaseModel):
    roadmap_id: str
    questions: List[QuestionItem]
