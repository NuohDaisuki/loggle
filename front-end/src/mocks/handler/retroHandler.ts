import { http, HttpResponse } from 'msw';
import type {
  DevlogsResponse,
  AIRetroResponse,
  GenerateAIRetroRequest,
  CreateRetroRequest,
} from '@/types/retro';

// 새로 만든 더미 데이터 import
import {
  mockDevlogs,
  mockAIRetroContent,
  mockResponses,
} from '@/data/retrocreate';

export const retroHandler = [
  // 개발일지 목록 조회 - mockDevlogs 사용
  http.get('/api/v1/retro/devlogs', ({ request }) => {
    const url = new URL(request.url);
    const retroProjectId = parseInt(
      url.searchParams.get('retro_project_id') || '0'
    );

    // 프로젝트 ID에 따라 다른 데이터 반환
    let filteredDevlogs = mockDevlogs;
    if (retroProjectId === 101) {
      filteredDevlogs = mockDevlogs.slice(0, 7);
    } else if (retroProjectId === 102) {
      filteredDevlogs = mockDevlogs.slice(3, 10);
    }

    // mockResponses 사용하되 데이터만 교체
    const response: DevlogsResponse = {
      message: mockResponses.devlogs.message,
      data: filteredDevlogs,
    };

    return HttpResponse.json(response, {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }),

  // AI 회고 초안 생성 - mockAIRetroContent 사용
  http.post('/api/v1/retro/write', async ({ request }) => {
    const body = (await request.json()) as GenerateAIRetroRequest;

    // 템플릿 유효성 검사
    if (!['KPT', 'TIL', 'CSS', 'NONE'].includes(body.template)) {
      return HttpResponse.json(
        { message: '지원하지 않는 템플릿입니다', error: 'INVALID_TEMPLATE' },
        { status: 400 }
      );
    }

    // devlogIds 유효성 검사
    if (!body.devlogIds || body.devlogIds.length === 0) {
      return HttpResponse.json(
        { message: '개발일지를 선택해주세요', error: 'NO_DEVLOGS' },
        { status: 400 }
      );
    }

    // mockAIRetroContent에서 해당 템플릿의 데이터 가져오기
    const aiContent = mockAIRetroContent[body.template];

    const response: AIRetroResponse = {
      message: 'AI 회고 초안 생성 완료',
      data: {
        aiRetro: aiContent,
      },
    };

    return HttpResponse.json(response, {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }),

  // 회고 저장 - mockResponses 사용
  http.post('/api/v1/retro', async ({ request }) => {
    const body = (await request.json()) as CreateRetroRequest;

    // 필수 필드 검증
    if (!body.title || !body.title.trim()) {
      return HttpResponse.json(
        { message: '제목을 입력해주세요', error: 'MISSING_TITLE' },
        { status: 400 }
      );
    }

    if (
      !body.template ||
      !['KPT', 'TIL', 'CSS', 'NONE'].includes(body.template)
    ) {
      return HttpResponse.json(
        { message: '올바른 템플릿을 선택해주세요', error: 'INVALID_TEMPLATE' },
        { status: 400 }
      );
    }

    if (!body.aiRetro) {
      return HttpResponse.json(
        { message: '회고 내용이 없습니다', error: 'MISSING_CONTENT' },
        { status: 400 }
      );
    }

    // mockResponses에서 성공 응답 사용
    return HttpResponse.json(mockResponses.createRetro, {
      status: 201,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }),
];

export default retroHandler;
