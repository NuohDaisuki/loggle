from fastapi import APIRouter, HTTPException
from app.models.extended_requests import ExtendedCommitAnalyzeRequest, ExtendedCommitData
from app.services.extended_github_collector import ExtendedGitHubCollector
from app.services.extended_gitlab_collector import ExtendedGitLabCollector
from typing import List
from datetime import datetime, timezone
from app.services.extended_gitlab_collector import NoCommitsFoundError

router = APIRouter()

def normalize_repository_url(url: str) -> str:
    """
    레포지토리 URL을 정규화합니다.
    - .git 확장자 제거
    - 트레일링 슬래시 제거
    """
    normalized_url = url.strip()
    
    # .git 확장자 제거
    if normalized_url.endswith('.git'):
        normalized_url = normalized_url[:-4]
    
    # 트레일링 슬래시 제거
    normalized_url = normalized_url.rstrip('/')
    
    return normalized_url
    
def calculate_extended_date_range(startDate: datetime, endDate: datetime = None) -> tuple[str, str]:
    """확장 날짜 범위를 UTC 기준 ISO8601 문자열로 반환합니다"""
    # 시작일을 UTC로 변환
    if startDate.tzinfo:
        start_utc = startDate.astimezone(timezone.utc)
    else:
        start_utc = startDate.replace(tzinfo=timezone.utc)
    
    # 종료일 처리 (없으면 현재 시간)
    if endDate:
        if endDate.tzinfo:
            end_utc = endDate.astimezone(timezone.utc)
        else:
            end_utc = endDate.replace(tzinfo=timezone.utc)
    else:
        end_utc = datetime.now(timezone.utc)
    
    # 시작일이 종료일보다 늦으면 에러
    if start_utc > end_utc:
        raise ValueError("시작 날짜가 종료 날짜보다 늦을 수 없습니다.")
    
    start_str = start_utc.strftime("%Y-%m-%dT%H:%M:%SZ")
    end_str = end_utc.strftime("%Y-%m-%dT%H:%M:%SZ")
    
    print(f"확장 수집 범위: {start_str} ~ {end_str}")
    return start_str, end_str


@router.post("/extended/commits", response_model=List[ExtendedCommitData])
async def analyze_extended_commits(request: ExtendedCommitAnalyzeRequest):
    """
    확장 GitHub/GitLab 커밋 분석 - 명시적 날짜 범위 지원
    Spring에서 호출하여 특정 기간의 커밋 데이터를 수집합니다.
    """
    try:
        repoUrl = request.repositoryUrl.strip().rstrip('.git')

        start_date_str, end_date_str = calculate_extended_date_range(
            request.startDate, request.endDate
        )

        if request.type == "github":
            collector = ExtendedGitHubCollector(repoUrl, request.accessToken)
        else:
            collector = ExtendedGitLabCollector(repoUrl, request.accessToken)

        # 새로운 collect_commits_with_range 메서드 사용
        commits_data = await collector.collect_commits_with_range(start_date_str, end_date_str)
        
        return commits_data
    
    except NoCommitsFoundError as e:
        # 커밋이 없는 경우 422 (Unprocessable Entity)
        raise HTTPException(status_code=422, detail=str(e))
    except ValueError as e:
        # 날짜 범위 오류
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"확장 커밋 분석 실패: {str(e)}")