from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from datetime import datetime

class CommitData(BaseModel):
    """커밋 데이터"""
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
    lang: Optional[str] = None
    license: Optional[str] = None

class DailyReport(BaseModel):
    """일일 리포트 모델"""
    date: str
    title: str
    summary: List[str]
    questions: List[Dict[str, str]]
    tags: List[str]
    total_changes: int