from fastapi import APIRouter, HTTPException
from app.models.requests import ReportGenerateRequest
from app.models.responses import DailyReport
from app.services.report_generator import ReportGenerator

router = APIRouter()

@router.post("/generate-reports", response_model=DailyReport)
async def generate_reports(request: ReportGenerateRequest):
    """
    커밋 데이터를 기반으로 일일 리포트를 생성합니다.
    Spring에서 커밋 분석 후 이 API를 호출합니다.
    """
    try:
        # 리포트 생성기 초기화
        generator = ReportGenerator()
        
        # 리포트 생성
        reports = await generator.generate_daily_reports(request.commits_data)
        
        # 응답
        return reports
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"리포트 생성 실패: {str(e)}")
