from pydantic import BaseModel, field_validator
from typing import List, Dict, Any, Optional, Union
from datetime import datetime

class CommitData(BaseModel):
    """커밋 데이터"""
    commit: str
    commitDate: Union[str, float]
    oldFile: str
    newFile: str
    # oldContents: str
    # newContents: str
    diff: str
    message: str
    repos: str
    additions: int
    deletions: int
    status: str
    lang: Optional[str] = None
    license: Optional[str] = None
    
    @field_validator('commitDate')
    @classmethod
    def validate_commit_date(cls, v):
        if isinstance(v, float):
            # timestamp를 ISO 문자열로 변환
            return datetime.fromtimestamp(v).strftime('%Y-%m-%dT%H:%M:%S.%fZ')
        return v  # 이미 string이면 그대로 반환



class DailyReport(BaseModel):
    """일일 리포트 모델"""
    period: str
    title: str
    summary: List[str]
    questions: List[Dict[str, str]]
    tags: List[str]
    sourceData: Optional[Dict[str, Any]] = None  # 확장용

class QuestionResponse(BaseModel):
    """질문 응답"""
    type: str
    question: str
    sourceData: Optional[Dict[str, Any]] = None  # 확장용

class BlogGenerateResponse(BaseModel):
    blogMarkdown: str

class RetroGenerateResponse(BaseModel):
    template: str
    content: Dict[str, str]  # 템플릿에 따라 다른 구조