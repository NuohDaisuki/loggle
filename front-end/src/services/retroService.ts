import type {
  Devlog,
  AIRetroContent,
  SaveRetroRequest,
  GenerateAIRetroRequest,
  DevlogsResponse,
  AIRetroResponse,
  CreateRetroResponse,
  RetroTemplate,
  RetroFolder, // 👈 추가
} from '@/types/retro';

const API_BASE_URL = '/api/v1';

// API 에러 처리
class APIError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = 'APIError';
  }
}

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

// 👇 회고 폴더 관련 타입 추가
interface RetroFoldersResponse {
  message: string;
  data: RetroFolder[];
}

interface RetroFolderRequest {
  retro_project_id: number;
  title: string;
  description: string;
  template: string;
}

interface RetroFolderResponse {
  message: string;
  data: null;
}

// 👇 인터페이스에 회고 폴더 메서드 추가
export interface RetroService {
  fetchDevlogs(retroProjectId: number): Promise<Devlog[]>;
  generateAIRetro(request: GenerateAIRetroRequest): Promise<AIRetroContent>;
  saveRetro(request: SaveRetroRequest): Promise<number>;
  getFolderTemplate(
    retroProjectId: number,
    retroFolderId: number
  ): Promise<{
    message: string;
    data: { template: RetroTemplate };
  }>;
  // 👇 회고 폴더 관련 메서드 추가
  getRetroFolders(retroProjectId: number): Promise<RetroFolder[]>;
  createRetroFolder(request: RetroFolderRequest): Promise<void>;
}

// 실제 구현
export const retroService: RetroService = {
  async fetchDevlogs(retroProjectId: number): Promise<Devlog[]> {
    const response = await apiRequest<DevlogsResponse>(
      `${API_BASE_URL}/retro/devlogs?retro_project_id=${retroProjectId}`
    );

    if (response.message === '회고용 개발일지 목록 조회 성공') {
      return response.data || [];
    }

    throw new Error('개발일지 목록을 불러올 수 없습니다');
  },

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

  async saveRetro(request: SaveRetroRequest): Promise<number> {
    const response = await apiRequest<CreateRetroResponse>(
      `${API_BASE_URL}/retro`,
      {
        method: 'POST',
        body: JSON.stringify(request),
      }
    );

    if (
      response.message === '개인 회고 저장 성공' ||
      response.message === '팀 회고 저장 성공'
    ) {
      return response.data?.retroId || 0;
    }

    throw new Error('회고 저장에 실패했습니다');
  },

  /**
   * 폴더 템플릿 조회 (팀 프로젝트용)
   */
  async getFolderTemplate(retroProjectId: number, retroFolderId: number) {
    const response = await apiRequest<{
      message: string;
      data: { template: RetroTemplate };
    }>(
      `${API_BASE_URL}/retros/templates?retroProjectId=${retroProjectId}&retroFolderId=${retroFolderId}`
    );

    if (response.message === '회고 템플릿 조회 성공') {
      return response;
    }

    throw new Error('템플릿 조회에 실패했습니다');
  },

  // 👇 회고 폴더 목록 조회
  async getRetroFolders(retroProjectId: number): Promise<RetroFolder[]> {
    const response = await apiRequest<RetroFoldersResponse>(
      `${API_BASE_URL}/retro-folders?retroProjectId=${retroProjectId}`
    );

    if (response.message === '회고 폴더 리스트 조회 성공') {
      return response.data || [];
    }

    throw new Error('회고 폴더 목록을 불러올 수 없습니다');
  },

  // 👇 회고 폴더 생성
  async createRetroFolder(request: RetroFolderRequest): Promise<void> {
    const response = await apiRequest<RetroFolderResponse>(
      `${API_BASE_URL}/retro-folders`,
      {
        method: 'POST',
        body: JSON.stringify(request),
      }
    );

    if (response.message === '팀 회고 폴더 생성 성공') {
      return;
    }

    throw new Error('회고 폴더 생성에 실패했습니다');
  },
};

export const getErrorMessage = (error: unknown): string => {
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

  if (error instanceof Error) {
    return error.message;
  }

  return '네트워크 연결을 확인해주세요';
};

// 👇 편의를 위한 콜백 방식 래퍼 함수들 (기존 RetroFolders 컴포넌트 호환용)
export const retroServiceCallbacks = {
  getRetroFolders: (
    retroProjectId: number,
    onSuccess: (data: RetroFolder[]) => void,
    onError: (error: string) => void
  ) => {
    retroService
      .getRetroFolders(retroProjectId)
      .then(onSuccess)
      .catch((error) => onError(getErrorMessage(error)));
  },
};
