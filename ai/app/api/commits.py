from fastapi import APIRouter, HTTPException
from app.models.requests import CommitAnalyzeRequest
from app.models.responses import CommitData
from app.services.github_collector import GitHubCollector
from app.services.gitlab_collector import GitLabCollector
from typing import List, Dict, Optional
from datetime import datetime, timedelta
from app.core.config import settings

router = APIRouter()

def calculate_effective_start_date(start_date_str: Optional[str]) -> str:
    """최종 수집 시작일을 계산하여 ISO8601 형식으로 반환합니다"""
    now = datetime.utcnow()
    fallback_date = now - timedelta(days=settings.DAYS_TO_COLLECT)

    if start_date_str:
        try:
            start_date = datetime.strptime(start_date_str, "%Y-%m-%dT%H:%M:%SZ")
            effective_date = max(start_date, fallback_date)
        except Exception as e:
            print(f"[WARN] start_date 파싱 실패: {e}, fallback 사용")
            effective_date = fallback_date
    else:
        effective_date = fallback_date

    return effective_date.strftime("%Y-%m-%dT%H:%M:%SZ")


@router.post("/commits", response_model=List[CommitData])
async def analyze_commits(request: CommitAnalyzeRequest):
    """
    GitHub/GitLab 커밋을 분석하여 데이터를 수집합니다.
    Spring에서 호출하여 결과를 바로 받아갑니다.
    """
    try:
        effective_start_date = calculate_effective_start_date(request.start_date)

        if request.platform == "github":
            collector = GitHubCollector(request.repository_url, request.access_token)
        else:
            collector = GitLabCollector(request.repository_url, request.access_token)

        commits_data = await collector.collect_commits(effective_start_date)
        return commits_data
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"커밋 분석 실패: {str(e)}")
