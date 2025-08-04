from fastapi import APIRouter, HTTPException
from app.models.requests import CommitAnalyzeRequest
from app.models.responses import CommitData
from app.services.github_collector import GitHubCollector
from app.services.gitlab_collector import GitLabCollector
from typing import List, Dict, Optional

router = APIRouter()

@router.post("/commits", response_model=List[CommitData])
async def analyze_commits(request: CommitAnalyzeRequest):
    """
    GitHub/GitLab 커밋을 분석하여 데이터를 수집합니다.
    Spring에서 호출하여 결과를 바로 받아갑니다.
    """
    try:
        if request.platform == "github":
            collector = GitHubCollector(request.repository_url, request.access_token)
        else:
            collector = GitLabCollector(request.repository_url, request.access_token)

        commits_data = await collector.collect_commits()
        return commits_data
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"커밋 분석 실패: {str(e)}")
