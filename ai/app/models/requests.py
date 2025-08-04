from pydantic import BaseModel, field_validator
from typing import Optional, List, Dict, Any
from app.models.responses import CommitData 

class CommitAnalyzeRequest(BaseModel):
    """커밋 분석 요청"""
    platform: str  # "github" or "gitlab"
    repository_url: str
    access_token: str
    start_date: Optional[str] = None # utc+9 한국시간으로 받음 (로직 안에서 utc로 파서 후 사용)
    
    @field_validator('platform')
    @classmethod
    def validate_platform(cls, v):
        if v not in ["github", "gitlab"]:
            raise ValueError('Platform must be "github" or "gitlab"')
        return v.lower()
    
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


class ReportGenerateRequest(BaseModel):
    """리포트 생성 요청"""
    commits_data: List[CommitData]
    
    @field_validator('commits_data')
    @classmethod
    def validate_commits_data(cls, v):
        if not v or not isinstance(v, list):
            raise ValueError('Commits data is required')
        return v
    

class QuestionGenerateRequest(BaseModel):
    """추가 질문 생성 요청"""
    commits_data: List[CommitData]
    
    @field_validator('commits_data')
    @classmethod
    def validate_commits_data(cls, v):
        if not v or not isinstance(v, list):
            raise ValueError('Commits data is required')
        return v