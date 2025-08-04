from fastapi import APIRouter, HTTPException
from app.models.requests import ReportGenerateRequest
from app.models.responses import ReportGenerateResponse
from app.services.report_generator import ReportGenerator

router = APIRouter()

@router.post("/generate-reports", response_model=ReportGenerateResponse)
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
        
        # 응답 생성
        return ReportGenerateResponse(
            success=True,
            total_reports=len(reports),
            reports=reports,
            generation_date=datetime.now().isoformat(),
            message=f"총 {len(reports)}개의 일일 리포트를 성공적으로 생성했습니다."
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"리포트 생성 실패: {str(e)}")
