import type {
  Devlog,
  AIRetroContent,
  CreateRetroRequest,
  GenerateAIRetroRequest,
  DevlogsResponse,
  AIRetroResponse,
  CreateRetroResponse,
} from '@/types/retro';

const API_BASE_URL = '/api/v1';

// API 에러 처리 유틸리티
class APIError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = 'APIError';
  }
}

// HTTP 요청 헬퍼 함수
async function apiRequest<T>(url: string, options?: RequestInit): Promise<T> {
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new APIError(response.status, `HTTP Error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    if (error instanceof APIError) {
      throw error;
    }
    throw new Error('네트워크 연결을 확인해주세요');
  }
}

// 회고 관련 API 서비스
export const retroService = {
  /**
   * 개발일지 목록 조회
   */
  async fetchDevlogs(retroProjectId: number): Promise<Devlog[]> {
    const response = await apiRequest<DevlogsResponse>(
      `${API_BASE_URL}/retro/devlogs?retro_project_id=${retroProjectId}`
    );

    if (response.message === '회고용 개발일지 목록 조회 성공') {
      return response.data || [];
    }

    throw new Error('개발일지 목록을 불러올 수 없습니다');
  },

  /**
   * AI 회고 초안 생성
   */
  async generateAIRetro(
    request: GenerateAIRetroRequest
  ): Promise<AIRetroContent> {
    const response = await apiRequest<AIRetroResponse>(
      `${API_BASE_URL}/retro/write`,
      {
        method: 'POST',
        body: JSON.stringify(request),
      }
    );

    if (response.message === 'AI 회고 초안 생성 완료') {
      return response.data.aiRetro;
    }

    throw new Error('AI 회고 초안 생성에 실패했습니다');
  },

  /**
   * 회고 저장
   */
  async saveRetro(request: CreateRetroRequest): Promise<number> {
    const response = await apiRequest<CreateRetroResponse>(
      `${API_BASE_URL}/retro`,
      {
        method: 'POST',
        body: JSON.stringify(request),
      }
    );

    if (response.message === '개인 회고 저장 성공') {
      return response.data?.retroId || 0;
    }

    throw new Error('회고 저장에 실패했습니다');
  },
};

// 에러 메시지 매핑
export const getErrorMessage = (error: any): string => {
  if (error instanceof APIError) {
    switch (error.status) {
      case 400:
        return '입력 정보를 확인해주세요';
      case 401:
        return '로그인이 필요합니다';
      case 403:
        return '권한이 없습니다';
      case 404:
        return '리소스를 찾을 수 없습니다';
      case 429:
        return '요청이 너무 많습니다. 잠시 후 다시 시도해주세요';
      case 500:
        return '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요';
      default:
        return '오류가 발생했습니다. 다시 시도해주세요';
    }
  }

  return error.message || '네트워크 연결을 확인해주세요';
};
