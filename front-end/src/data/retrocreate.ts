import type {
  Devlog,
  AIRetroContent,
  CreateRetroRequest,
  GenerateAIRetroRequest,
  DevlogsResponse,
  AIRetroResponse,
  CreateRetroResponse,
  RetroTemplate,
} from '@/types/retro';

// 개발일지 더미 데이터
export const mockDevlogs: Devlog[] = [
  {
    id: 1,
    title: 'React Hook 학습 및 컴포넌트 리팩토링',
    tags: ['React', 'Hook', '리팩토링'],
  },
  {
    id: 2,
    title: 'TypeScript 타입 정의 및 API 연동',
    tags: ['TypeScript', 'API', '타입정의'],
  },
  {
    id: 3,
    title: 'CSS-in-JS 스타일링 적용',
    tags: ['CSS', 'Styled-Components', '디자인'],
  },
  {
    id: 4,
    title: '상태 관리 라이브러리 도입 검토',
    tags: ['Redux', 'Zustand', '상태관리'],
  },
  {
    id: 5,
    title: '단위 테스트 작성 및 테스트 커버리지 개선',
    tags: ['Jest', 'Testing', '품질관리'],
  },
  {
    id: 6,
    title: '성능 최적화 및 번들 사이즈 개선',
    tags: ['성능', '최적화', '웹팩'],
  },
  {
    id: 7,
    title: '접근성 개선 및 시멘틱 HTML 적용',
    tags: ['접근성', '시멘틱', '웹표준'],
  },
  {
    id: 8,
    title: 'CI/CD 파이프라인 구축',
    tags: ['DevOps', '자동화', '배포'],
  },
  {
    id: 9,
    title: '에러 핸들링 및 로깅 시스템 구축',
    tags: ['에러처리', '로깅', '모니터링'],
  },
  {
    id: 10,
    title: '코드 리뷰 프로세스 개선',
    tags: ['코드리뷰', '협업', '품질'],
  },
];

// 템플릿별 AI 회고 내용 더미 데이터
export const mockAIRetroContent: Record<RetroTemplate, AIRetroContent> = {
  KPT: {
    keep: `• React Hook을 활용한 컴포넌트 설계가 매우 효과적이었습니다.
• TypeScript 타입 정의를 통해 런타임 에러를 사전에 방지할 수 있었습니다.
• 코드 리뷰를 통한 지식 공유가 팀 전체의 역량 향상에 도움이 되었습니다.
• 체계적인 테스트 작성으로 코드 품질이 향상되었습니다.`,

    problem: `• 성능 최적화에 대한 고려가 부족했습니다.
• API 에러 처리가 일관성 없게 구현되었습니다.
• 접근성 가이드라인 준수가 미흡했습니다.
• 문서화가 개발 속도를 따라가지 못했습니다.`,

    try: `• 메모이제이션과 지연 로딩을 활용한 성능 최적화를 시도해보겠습니다.
• 통일된 에러 처리 시스템을 구축하겠습니다.
• WCAG 가이드라인을 학습하여 접근성을 개선하겠습니다.
• 개발과 동시에 문서를 작성하는 습관을 기르겠습니다.`,
  },

  TIL: {
    Q1: '오늘 가장 중요하게 배운 기술적 내용은 무엇인가요?',
    A1: 'React의 useCallback과 useMemo 훅을 활용한 성능 최적화 기법을 학습했습니다. 특히 의존성 배열 관리의 중요성을 깨달았습니다.',

    Q2: '어떤 문제를 해결했고, 그 과정에서 어떤 어려움이 있었나요?',
    A2: 'API 호출 시 발생하는 메모리 누수 문제를 해결했습니다. useEffect 내에서 cleanup 함수를 제대로 구현하지 않아 발생한 문제였습니다.',

    Q3: '내일 또는 앞으로 개선하거나 학습하고 싶은 부분은 무엇인가요?',
    A3: 'React Query를 도입하여 서버 상태 관리를 더 효율적으로 처리하고, 캐싱 전략에 대해 더 깊이 학습하고 싶습니다.',
  },

  CSS: {
    Q1: '계속해서 유지하고 싶은 좋은 습관이나 방법론은 무엇인가요?',
    A1: '컴포넌트별로 작은 단위의 테스트를 작성하는 습관과, 코드 작성 전 설계를 충분히 고민하는 접근 방식을 계속 유지하고 싶습니다.',

    Q2: '중단하거나 개선해야 할 비효율적인 부분은 무엇인가요?',
    A2: '급하다는 이유로 타입 정의를 대충 any로 처리하는 습관과, 에러 처리를 나중으로 미루는 습관을 중단해야 합니다.',

    Q3: '새롭게 시작하거나 시도해보고 싶은 방법은 무엇인가요?',
    A3: '페어 프로그래밍을 통한 실시간 코드 리뷰와, 성능 프로파일링 도구를 활용한 체계적인 최적화 작업을 시작해보고 싶습니다.',
  },

  NONE: {
    Q1: '이번 개발 기간 동안 가장 뿌듯했던 순간은?',
    A1: '복잡한 비즈니스 로직을 깔끔한 커스텀 훅으로 추상화해서 여러 컴포넌트에서 재사용할 수 있게 만든 순간이 가장 뿌듯했습니다.',

    Q2: '예상보다 시간이 많이 걸린 작업과 그 이유는?',
    A2: 'TypeScript 타입 에러를 해결하는데 예상보다 오래 걸렸습니다. 복잡한 제네릭 타입을 다루면서 타입 추론이 제대로 되지 않아 많은 시행착오를 겪었습니다.',

    Q3: '팀원들과의 협업에서 배운 점은?',
    A3: '코드 리뷰에서 받은 피드백을 통해 더 나은 추상화 방법을 배웠고, 다른 사람이 이해하기 쉬운 코드를 작성하는 것의 중요성을 깨달았습니다.',
  },
};

// 요청 데이터 예시
export const mockGenerateAIRetroRequests: Record<
  RetroTemplate,
  GenerateAIRetroRequest
> = {
  KPT: {
    template: 'KPT',
    devlogIds: [1, 2, 3, 4, 5],
  },
  TIL: {
    template: 'TIL',
    devlogIds: [6, 7, 8],
  },
  CSS: {
    template: 'CSS',
    devlogIds: [2, 4, 9],
  },
  NONE: {
    template: 'NONE',
    devlogIds: [1, 5, 7, 10],
  },
};

export const mockCreateRetroRequests: Record<
  RetroTemplate,
  CreateRetroRequest
> = {
  KPT: {
    retroProjectId: 101,
    retroFolderId: 201,
    title: '1주차 KPT 회고',
    description: '첫 번째 주차 개발 경험을 KPT 형식으로 정리한 회고입니다.',
    template: 'KPT',
    aiRetro: mockAIRetroContent.KPT,
  },
  TIL: {
    retroProjectId: 101,
    retroFolderId: 202,
    title: '2주차 TIL 회고',
    description: '두 번째 주차 학습 내용을 TIL 형식으로 정리한 회고입니다.',
    template: 'TIL',
    aiRetro: mockAIRetroContent.TIL,
  },
  CSS: {
    retroProjectId: 101,
    retroFolderId: null,
    title: '3주차 CSS 회고',
    description:
      '세 번째 주차를 Continue-Stop-Start 형식으로 분석한 회고입니다.',
    template: 'CSS',
    aiRetro: mockAIRetroContent.CSS,
  },
  NONE: {
    retroProjectId: 102,
    retroFolderId: 203,
    title: '자유형 개인 회고',
    description: '자유로운 형식으로 작성한 개인 회고입니다.',
    template: 'NONE',
    aiRetro: mockAIRetroContent.NONE,
  },
};

// API 응답 더미 데이터
export const mockResponses = {
  devlogs: {
    message: '회고용 개발일지 목록 조회 성공',
    data: mockDevlogs,
  } as DevlogsResponse,

  aiRetroKPT: {
    message: 'AI 회고 초안 생성 완료',
    data: {
      aiRetro: mockAIRetroContent.KPT,
    },
  } as AIRetroResponse,

  aiRetroTIL: {
    message: 'AI 회고 초안 생성 완료',
    data: {
      aiRetro: mockAIRetroContent.TIL,
    },
  } as AIRetroResponse,

  aiRetroCSS: {
    message: 'AI 회고 초안 생성 완료',
    data: {
      aiRetro: mockAIRetroContent.CSS,
    },
  } as AIRetroResponse,

  aiRetroNONE: {
    message: 'AI 회고 초안 생성 완료',
    data: {
      aiRetro: mockAIRetroContent.NONE,
    },
  } as AIRetroResponse,

  createRetro: {
    message: '개인 회고 저장 성공',
    data: {
      retroId: 999,
    },
  } as CreateRetroResponse,
};
