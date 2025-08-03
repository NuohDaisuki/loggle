from pydantic import BaseModel, field_validator
from typing import Optional

class AnalyzeRequest(BaseModel):
    repository_url: str
    access_token: str
    # days_to_collect는 항상 3으로 고정
    
    @field_validator('repository_url')
    @classmethod
    def validate_repo_url(cls, v):
        if not v or not isinstance(v, str):
            raise ValueError('Repository URL is required')
        return v.strip()
    
    @field_validator('access_token')
    @classmethod
    def validate_token(cls, v):
        if not v or not isinstance(v, str):
            raise ValueError('Access token is required')
        return v.strip()
    
    @property
    def days_to_collect(self) -> int:
        """항상 3일로 고정"""
        return 3

class ReportGenerateRequest(BaseModel):
    task_id: str
    report_type: Optional[str] = "daily"  # daily, weekly, summary
    
    @field_validator('task_id')
    @classmethod
    def validate_task_id(cls, v):
        if not v or not isinstance(v, str):
            raise ValueError('Task ID is required')
        return v.strip()
