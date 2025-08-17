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
from app.services.gitlab_collector_content_remove import NoCommitsFoundError

router = APIRouter()

def calculate_effective_start_date(startDate: Optional[datetime]) -> str:
    """최종 수집 시작일을 UTC 기준 ISO8601 문자열로 반환합니다""" # UTC +9 가 아닌 UTC 기준입니다
    now = datetime.now(timezone.utc)
    fallback_date = now - timedelta(days=settings.DAYS_TO_COLLECT)

    if startDate:
        try:
            # 이미 datetime 객체이므로 파싱 불필요, UTC로 변환
            if startDate.tzinfo:
                startDate = startDate.astimezone(timezone.utc)
            else:
                startDate = startDate.replace(tzinfo=timezone.utc)
            
            effective_date = max(startDate, fallback_date)
        except Exception as e:
            print(f"[WARN] start_date 파싱 실패: {e}, fallback 사용")
            effective_date = fallback_date
    else:
        effective_date = fallback_date

    print(effective_date)

    return effective_date.strftime("%Y-%m-%dT%H:%M:%SZ")


@router.post("/commits", response_model=List[CommitData])
async def analyze_commits(request: CommitAnalyzeRequest):
    """
    GitHub/GitLab 커밋을 분석하여 데이터를 수집합니다.
    Spring에서 호출하여 결과를 바로 받아갑니다.
    """
    try:
        repoUrl = request.repositoryUrl.strip()
        if repoUrl.endswith('.git'):
            repoUrl = repoUrl[:-4]
            
        print(f"DEBUG: repoUrl = '{repoUrl}'")

        effective_start_date = calculate_effective_start_date(request.startDate)

        if request.type == "github":
            collector = GitHubCollector(repoUrl, request.accessToken)
        else:
            collector = GitLabCollector(repoUrl, request.accessToken)

        commits_data = await collector.collect_commits(effective_start_date)
        return commits_data
    
    except NoCommitsFoundError as e:
        # 커밋이 없는 경우 422 (Unprocessable Entity)
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"커밋 분석 실패: {str(e)}")
