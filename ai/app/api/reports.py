from fastapi import APIRouter, HTTPException, BackgroundTasks
from app.models.requests import ReportGenerateRequest
from app.models.responses import TaskResponse
from app.services.report_generator import ReportGenerator
from app.utils.storage import task_storage

router = APIRouter()

@router.post("/generate-reports", response_model=TaskResponse)
async def generate_reports(request: ReportGenerateRequest, background_tasks: BackgroundTasks):
    """수집된 커밋 데이터로 일일 리포트를 생성합니다."""
    task_data = task_storage.get_task(request.task_id)
    if not task_data:
        raise HTTPException(status_code=404, detail="작업을 찾을 수 없습니다.")
    
    if task_data["status"] != "completed":
        raise HTTPException(status_code=400, detail="커밋 수집이 완료되지 않았습니다.")
    
    # 리포트 생성 작업 ID
    report_task_id = f"{request.task_id}_report"
    
    task_storage.create_task(report_task_id, {
        "status": "pending",
        "progress": 0,
        "message": "리포트 생성 대기 중...",
        "parent_task": request.task_id
    })
    
    # 백그라운드에서 리포트 생성
    generator = ReportGenerator()
    commits_data = task_data["result"]["commits_data"]
    
    background_tasks.add_task(generator.generate_reports, commits_data, report_task_id)
    
    return TaskResponse(
        task_id=report_task_id,
        status="pending",
        message="리포트 생성을 시작합니다."
    )
