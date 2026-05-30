from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from datetime import datetime

# --- Resume Schemas ---
class ResumeBase(BaseModel):
    filename: str
    file_size: int

class ResumeCreate(ResumeBase):
    extracted_text: str

class ResumeResponse(ResumeBase):
    id: int
    upload_date: datetime

    class Config:
        from_attributes = True

# --- Structured Suggestion Details ---
class BulletSuggestion(BaseModel):
    original: str = Field(description="The original weak resume sentence or description")
    improved: str = Field(description="The improved high-impact resume sentence with metrics and action verbs")
    rationale: str = Field(description="The reasoning behind the change, referencing JD keywords")

class ImprovementSuggestionsSchema(BaseModel):
    summary: str = Field(description="General analysis summary and overall resume vibe")
    bullets: List[BulletSuggestion] = Field(default=[], description="Concrete rewrites of resume sections")
    skills_to_acquire: List[str] = Field(default=[], description="Concrete skills, frameworks, or languages to learn for this role")
    education_certification: List[str] = Field(default=[], description="Recommended online courses or industry certifications")

# --- Analysis Schemas ---
class AnalysisRequest(BaseModel):
    job_title: Optional[str] = "Selected Job Role"
    job_description: str

class AnalysisCreate(BaseModel):
    resume_id: int
    job_title: str
    job_description: str
    match_score: int
    matched_skills: List[str]
    missing_skills: List[str]
    improvement_suggestions: Dict[str, Any]

class AnalysisResponse(BaseModel):
    id: int
    resume_id: int
    job_title: str
    job_description: str
    match_score: int
    matched_skills: List[str]
    missing_skills: List[str]
    improvement_suggestions: Dict[str, Any]
    analyzed_at: datetime
    resume: ResumeResponse

    class Config:
        from_attributes = True

class HistoryItem(BaseModel):
    id: int
    resume_filename: str
    job_title: str
    match_score: int
    analyzed_at: datetime

    class Config:
        from_attributes = True
