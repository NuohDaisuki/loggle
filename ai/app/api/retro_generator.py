from fastapi import APIRouter, HTTPException
from app.models.requests import RetroGenerateRequest
from app.services.retro_generator import RetroGenerator

router = APIRouter()

@router.post("/generate-retro")
async def generate_retro(request: RetroGenerateRequest):
    """
    여러 개발일지를 기반으로 회고 초안을 생성합니다.
    """
    try:
        generator = RetroGenerator()
        retro_data = await generator.generate_retro_draft(request.devlogs, request.template)
        return retro_data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"회고 생성 실패: {str(e)}")

