from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class ExtendedCommitAnalyzeRequest(BaseModel):
    """확장 커밋 분석 요청 - 시작/종료 날짜 범위 지원"""
    type: str  # "github" or "gitlab"
    repositoryUrl: str
    accessToken: str
    startDate: datetime  # 필수
    endDate: Optional[datetime] = None  # 선택적, null이면 현재 시간까지

class ExtendedCommitData(BaseModel):
    """확장 커밋 데이터 - 날짜 범위 정보 포함"""
    commit: str
    commitDate: datetime
    oldFile: str
    newFile: str
    diff: str
    message: str
    lang: Optional[str]
    license: Optional[str]
    repos: str
    additions: int
    deletions: int
    status: str