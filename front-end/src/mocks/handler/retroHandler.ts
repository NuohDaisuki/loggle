// src/mocks/retroHandler.ts (수정 버전)
import { http, HttpResponse } from 'msw';
import type {
  DevlogsResponse,
  AIRetroResponse,
  GenerateAIRetroRequest,
  SaveRetroRequest,
  RetroTemplate,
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
      message: '회고용 개발일지 목록 조회 성공',
      data: filteredDevlogs,
    };

    return HttpResponse.json(response, { status: 200 });
  }),

  // AI 회고 초안 생성 (중복 제거 및 타입 수정)
  http.post('/api/v1/retro/write', async ({ request }) => {
    const body = (await request.json()) as GenerateAIRetroRequest;

    console.log('🤖 AI 회고 초안 생성:', body);

    // 유효성 검사
    if (!body.devlogIds || body.devlogIds.length === 0) {
      return HttpResponse.json(
        { message: '개발일지를 선택해주세요', error: 'NO_DEVLOGS' },
        { status: 400 }
      );
    }

    // 템플릿 처리 및 타입 안전성 확보
    const defaultTemplate: RetroTemplate = 'kpt';
    let template: RetroTemplate = defaultTemplate;

    if (body.template) {
      // API에서는 소문자로 받지만, 내부적으로는 RetroTemplate 타입 사용
      const templateMapping: Record<string, RetroTemplate> = {
        kpt: 'kpt',
        til: 'til',
        css: 'css',
        NONE: 'NONE',
        // 대문자도 지원 (하위 호환성)
        KPT: 'kpt',
        TIL: 'til',
        CSS: 'css',
      };

      template = templateMapping[body.template] || defaultTemplate;
    }

    // 유효한 템플릿인지 검증
    const validTemplates: RetroTemplate[] = ['kpt', 'til', 'css', 'NONE'];
    if (!validTemplates.includes(template)) {
      return HttpResponse.json(
        { message: '지원하지 않는 템플릿입니다', error: 'INVALID_TEMPLATE' },
        { status: 400 }
      );
    }

    // AI 생성 시뮬레이션
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // mockAIRetroContent에서 올바른 키로 접근
    const content = mockAIRetroContent[template];

    if (!content) {
      return HttpResponse.json(
        {
          message: '해당 템플릿의 콘텐츠를 찾을 수 없습니다',
          error: 'CONTENT_NOT_FOUND',
        },
        { status: 500 }
      );
    }

    const response: AIRetroResponse = {
      message: 'AI 회고 초안 생성 완료',
      data: {
        template: template, // 이제 RetroTemplate 타입으로 안전함
        content: content,
      },
    };

    return HttpResponse.json(response, { status: 200 });
  }),

  // 회고 저장
  http.post('/api/v1/retro', async ({ request }) => {
    const body = (await request.json()) as SaveRetroRequest;

    // content 필드 검증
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
      data: null, // 실제 API 명세에 따라 null 반환
    };

    return HttpResponse.json(response, { status: 201 });
  }),
];

export default retroHandler;
