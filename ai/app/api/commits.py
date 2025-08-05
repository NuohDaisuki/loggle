from fastapi import APIRouter, HTTPException
from app.models.requests import CommitAnalyzeRequest
from app.models.responses import CommitData
# from app.services.github_collector import GitHubCollector
# from app.services.gitlab_collector import GitLabCollector
from app.services.github_collector_content_remove import GitHubCollector
from app.services.gitlab_collector_content_remove import GitLabCollector
from typing import List, Dict, Optional
from datetime import datetime, timedelta, timezone
from app.core.config import settings
from dateutil import parser 

router = APIRouter()

def calculate_effective_start_date(start_date_str: Optional[str]) -> str:
    """최종 수집 시작일을 UTC 기준 ISO8601 문자열로 반환합니다""" # UTC +9 가 아닌 UTC 기준입니다
    now = datetime.now(timezone.utc)
    fallback_date = now - timedelta(days=settings.DAYS_TO_COLLECT)
    print("fallback_date")
    print(fallback_date)

    if start_date_str:
        try:
            # 자동으로 ISO 포맷, 시간대까지 처리
            print("start_date")
            start_date = parser.parse(start_date_str)
            print(start_date)

            # UTC로 변환 (aware → aware)
            if start_date.tzinfo:
                start_date = start_date.astimezone(timezone.utc)
            else:
                # naive인 경우도 UTC로 간주
                start_date = start_date.replace(tzinfo=timezone.utc)

            print(start_date)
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

        if request.type == "github":
            collector = GitHubCollector(request.repository_url, request.access_token)
        else:
            collector = GitLabCollector(request.repository_url, request.access_token)

        commits_data = await collector.collect_commits(effective_start_date)
        return commits_data
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"커밋 분석 실패: {str(e)}")
