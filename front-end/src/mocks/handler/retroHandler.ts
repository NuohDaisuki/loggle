// src/mocks/retroHandler.ts 수정
import { http, HttpResponse } from 'msw';
import type {
  DevlogsResponse,
  AIRetroResponse,
  GenerateAIRetroRequest,
  SaveRetroRequest,
} from '@/types/retro';

import { mockDevlogs, mockAIRetroContent } from '@/data/retrocreate';

export const retroHandler = [
  // 개발일지 목록 조회
  http.get('/api/v1/retro/devlogs', ({ request }) => {
    const url = new URL(request.url);
    const retroProjectId = parseInt(
      url.searchParams.get('retro_project_id') || '0'
    );

    let filteredDevlogs = mockDevlogs;
    if (retroProjectId === 101) {
      filteredDevlogs = mockDevlogs.slice(0, 7);
    } else if (retroProjectId === 102) {
      filteredDevlogs = mockDevlogs.slice(3, 10);
    }

    const response: DevlogsResponse = {
      message: '회고용 개발일지 목록 조회 성공', // ✅ 정확한 메시지
      data: filteredDevlogs,
    };

    return HttpResponse.json(response, { status: 200 });
  }),

  // AI 회고 초안 생성 - 응답 구조 수정
  http.post('/api/v1/retro/write', async ({ request }) => {
    const body = (await request.json()) as GenerateAIRetroRequest;

    // template 유효성 검사 (선택적 필드)
    const template = body.template || 'KPT';
    if (!['KPT', 'TIL', 'CSS', 'NONE'].includes(template)) {
      return HttpResponse.json(
        { message: '지원하지 않는 템플릿입니다', error: 'INVALID_TEMPLATE' },
        { status: 400 }
      );
    }

    if (!body.devlogIds || body.devlogIds.length === 0) {
      return HttpResponse.json(
        { message: '개발일지를 선택해주세요', error: 'NO_DEVLOGS' },
        { status: 400 }
      );
    }

    // 응답 구조를 CreateRetro 컴포넌트에 맞게 수정
    const aiContent = mockAIRetroContent[template];

    const response: AIRetroResponse = {
      message: 'AI 회고 초안 생성 완료',
      data: {
        template: template,
        aiRetro: aiContent, // ✅ 올바른 구조
      },
    };

    return HttpResponse.json(response, { status: 200 });
  }),

  // 회고 저장 - 필드명 수정
  http.post('/api/v1/retro', async ({ request }) => {
    const body = (await request.json()) as SaveRetroRequest;

    // content 필드 검증 (aiRetro → content)
    if (!body.content) {
      return HttpResponse.json(
        { message: '회고 내용이 없습니다', error: 'MISSING_CONTENT' },
        { status: 400 }
      );
    }

    // 개인 프로젝트인 경우 제목 필수
    if (!body.retroFolderId && (!body.title || !body.title.trim())) {
      return HttpResponse.json(
        { message: '제목을 입력해주세요', error: 'MISSING_TITLE' },
        { status: 400 }
      );
    }

    // 응답 메시지 조건부 설정
    const isTeamProject = !!body.retroFolderId;
    const response = {
      message: isTeamProject ? '팀 회고 저장 성공' : '개인 회고 저장 성공',
      data: {
        retroId: Math.floor(Math.random() * 1000) + 1, // 랜덤 ID 생성
      },
    };

    return HttpResponse.json(response, { status: 201 });
  }),
];

export default retroHandler;
