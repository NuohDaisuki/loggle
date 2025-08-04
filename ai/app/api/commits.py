from fastapi import APIRouter, HTTPException, BackgroundTasks
from app.models.requests import AnalyzeRequest
from app.models.responses import TaskResponse, StatusResponse
from app.services.platform_detector import PlatformDetector, Platform
from app.services.github_service import GitHubService
from app.services.gitlab_service import GitLabService
from app.utils.storage import task_storage
import uuid

router = APIRouter()

@router.post("/analyze", response_model=TaskResponse)
async def analyze_commits(request: AnalyzeRequest, background_tasks: BackgroundTasks):
    """커밋 분석 작업을 시작합니다."""
    try:
        # 플랫폼 감지
        platform, api_url, repo_path = PlatformDetector.detect_platform(request.repository_url)
        
        # 작업 ID 생성
        task_id = str(uuid.uuid4())
        
        # 작업 상태 초기화
        task_storage.create_task(task_id, {
            "status": "pending",
            "progress": 0,
            "message": "작업 대기 중...",
            "platform": platform.value,
            "repository": repo_path
        })
        
        # 서비스 인스턴스 생성 (days_to_collect는 항상 3)
        if platform == Platform.GITHUB:
            service = GitHubService(api_url, repo_path, request.access_token, 3)
        else:
            service = GitLabService(api_url, repo_path, request.access_token, 3)
        
        # 백그라운드 작업 시작
        background_tasks.add_task(service.collect_commits, task_id)
        
        return TaskResponse(
            task_id=task_id,
            status="pending",
            message=f"{platform.value.upper()} 레포지토리 분석을 시작합니다."
        )
        
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"서버 오류: {str(e)}")

@router.get("/status/{task_id}", response_model=StatusResponse)
async def get_task_status(task_id: str):
    """작업 상태를 조회합니다."""
    task_data = task_storage.get_task(task_id)
    if not task_data:
        raise HTTPException(status_code=404, detail="작업을 찾을 수 없습니다.")
    
    return StatusResponse(
        task_id=task_id,
        status=task_data["status"],
        progress=task_data.get("progress"),
        message=task_data.get("message"),
        result=task_data.get("result"),
        created_at=task_data.get("created_at"),
        updated_at=task_data.get("updated_at")
    )
