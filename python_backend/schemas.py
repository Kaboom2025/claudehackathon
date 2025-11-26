"""Pydantic schemas for API request/response validation"""

from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime


# Auth Schemas
class UserResponse(BaseModel):
    id: str
    email: Optional[str] = None
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    profile_image_url: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# Resume Schemas
class ResumeRequest(BaseModel):
    resume_latex: str
    additional_projects: Optional[str] = None


class ResumeResponse(BaseModel):
    id: int
    user_id: str
    resume_latex: str
    additional_projects: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# GitHub Repo Schemas (Placeholder)
class GitHubRepoRequest(BaseModel):
    repo_url: str
    repo_name: str
    description: Optional[str] = None
    language: Optional[str] = None


class GitHubRepoResponse(BaseModel):
    id: int
    user_id: str
    repo_url: str
    repo_name: str
    description: Optional[str] = None
    language: Optional[str] = None
    is_selected: bool
    created_at: datetime

    class Config:
        from_attributes = True


# Optimization Schemas
class OptimizeResumeRequest(BaseModel):
    job_description: str
    additional_projects: Optional[str] = None


class SelectedItem(BaseModel):
    id: str
    type: str  # "experience", "project", "additional"
    section: str
    reasoning: str


class OptimizeResumeResponse(BaseModel):
    optimized_latex: str
    success: bool
    selected_items: List[SelectedItem]
    keywords_emphasized: List[str]
    compilation_attempts: int
    errors: List[str] = []


class OptimizationHistoryEntry(BaseModel):
    id: int
    user_id: str
    job_description: str
    optimized_latex: str
    selected_items: Optional[Dict[str, Any]] = None
    keywords: Optional[Dict[str, Any]] = None
    created_at: datetime

    class Config:
        from_attributes = True


class OptimizationHistoryRequest(BaseModel):
    job_description: str
    optimized_latex: str
    selected_items: Optional[Dict[str, Any]] = None
    keywords: Optional[Dict[str, Any]] = None
