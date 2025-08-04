from pydantic import BaseModel
from typing import Optional, Dict, Any, List
from datetime import datetime

class TaskResponse(BaseModel):
    task_id: str
    status: str
    message: str

class StatusResponse(BaseModel):
    task_id: str
    status: str  # pending, processing, completed, failed
    progress: Optional[int] = None
    message: Optional[str] = None
    result: Optional[Dict[str, Any]] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

class CommitData(BaseModel):
    commit: str
    commit_date: str
    old_file: str
    new_file: str
    old_contents: str
    new_contents: str
    diff: str
    message: str
    repos: str
    additions: int
    deletions: int
    status: str

class DailyReport(BaseModel):
    date: str
    title: str
    summary: List[str]
    questions: List[Dict[str, str]]
    tags: List[str]
    total_changes: int