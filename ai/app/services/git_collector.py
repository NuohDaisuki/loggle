import asyncio
import aiohttp
from abc import ABC, abstractmethod
from typing import List, Dict, Any
from app.core.config import settings

class GitCollectorBase(ABC):
    def __init__(self, api_url: str, repo_path: str, token: str, days: int):
        self.api_url = api_url
        self.repo_path = repo_path
        self.token = token
        self.days = days
        self.semaphore = asyncio.Semaphore(settings.MAX_CONCURRENT_REQUESTS)
    
    @abstractmethod
    async def get_authenticated_user(self) -> str:
        """인증된 사용자 정보 반환"""
        pass
    
    @abstractmethod
    async def collect_commits(self, task_id: str) -> List[Dict[str, Any]]:
        """커밋 데이터 수집"""
        pass
    
    async def make_request(self, session: aiohttp.ClientSession, url: str):
        """공통 HTTP 요청 메서드"""
        async with self.semaphore:
            try:
                async with session.get(url, headers=self.headers) as response:
                    if response.status == 200:
                        return await response.json()
                    else:
                        print(f"요청 실패: {url}, 상태코드: {response.status}")
                        return None
            except Exception as e:
                print(f"요청 중 오류 발생: {url}, {e}")
                return None
