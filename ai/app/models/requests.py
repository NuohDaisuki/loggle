from pydantic import BaseModel, field_validator
from typing import Optional, List, Dict, Any, Union
from app.models.responses import CommitData 
from datetime import datetime

class CommitAnalyzeRequest(BaseModel):
    """커밋 분석 요청"""
    type: str
    repositoryUrl: str
    accessToken: str      
    startDate: Optional[Union[str, float]] # utc+9 한국시간으로 받음 (로직 안에서 utc로 파서 후 사용)
    
    @field_validator('type')
    @classmethod
    def validate_type(cls, v):
        # 어떤 문자든 소문자로 변환하고 github/gitlab 체크
        v = v.lower()
        if v not in ["github", "gitlab"]:
            raise ValueError('Type must be "github" or "gitlab"')
        return v.lower()
    
    @field_validator('repositoryUrl')
    @classmethod
    def validate_repo_url(cls, v):
        if not v or not isinstance(v, str):
            raise ValueError('Repository URL is required')
        return v.strip()
    
    @field_validator('accessToken')
    @classmethod
    def validate_token(cls, v):
        if not v or not isinstance(v, str):
            raise ValueError('Access token is required')
        return v.strip()
    
    @field_validator('startDate')
    @classmethod
    def validate_start_date(cls, v):
        if v is None:  # None 허용
            return None
        if isinstance(v, float):
            # timestamp를 datetime으로 변환
            return datetime.fromtimestamp(v)
        elif isinstance(v, str):
            # ISO 문자열을 datetime으로 변환
            try:
                return datetime.fromisoformat(v.replace('Z', '+00:00'))
            except:
                return datetime.fromisoformat(v)
        else:
            raise ValueError('Start date must be a string or timestamp')
    

class ReportGenerateRequest(BaseModel):
    """리포트 생성 요청"""
    commitsData: List[CommitData]
    
    @field_validator('commitsData')
    @classmethod
    def validate_commits_data(cls, v):
        if not v or not isinstance(v, list):
            raise ValueError('Commits data is required')
        return v
    

class QuestionGenerateRequest(BaseModel):
    """추가 질문 생성 요청"""
    commitsData: List[CommitData]
    
    @field_validator('commitsData')
    @classmethod
    def validate_commits_data(cls, v):
        if not v or not isinstance(v, list):
            raise ValueError('Commits data is required')
        return v
    
# 아래는 블로그 마크다운
class Tag(BaseModel):
    id: int
    name: str

class DevlogEntry(BaseModel):
    title: str
    tags: List[Tag]
    content: str  # 마크다운 형식 문자열

class BlogGenerateRequest(BaseModel):
    devlogs: List[DevlogEntry]
    prompt: str

    @field_validator("devlogs")
    @classmethod
    def validate_entries(cls, v):
        if not v or not isinstance(v, list):
            raise ValueError("devlogs는 비어 있으면 안 됩니다.")
        return v

# 회고 ai
class DevlogForRetro(BaseModel):
    title: str
    content: str
    tags: List[str]
    createdAt: str  # ISO 형식 날짜

class RetroGenerateRequest(BaseModel):
    devlogs: List[DevlogForRetro]
    template: str  # KPT, TIL, CSS, NONE

    @field_validator("devlogs")
    @classmethod
    def validate_devlogs(cls, v):
        if not v or not isinstance(v, list):
            raise ValueError("devlogs는 비어 있으면 안 됩니다.")
        return v
    
    @field_validator("template")
    @classmethod
    def validate_template(cls, v):
        if v not in ["KPT", "TIL", "CSS", "NONE"]:
            raise ValueError("template는 KPT, TIL, CSS, NONE 중 하나여야 합니다.")
        return v
