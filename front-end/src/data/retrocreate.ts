import type {
  Devlog,
  AIRetroContent,
  SaveRetroRequest,
  GenerateAIRetroRequest,
  DevlogsResponse,
  AIRetroResponse,
  CreateRetroResponse,
  //RetroTemplate,
} from '@/types/retro';

// 개발일지 더미 데이터 (기존과 동일)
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

// 🔥 수정: bullet point 제거
export const mockAIRetroContent: Record<string, AIRetroContent> = {
  KPT: {
    keep: 'React Hook을 활용한 컴포넌트 설계가 매우 효과적이었습니다.\nTypeScript 타입 정의를 통해 런타임 에러를 사전에 방지할 수 있었습니다.\n코드 리뷰를 통한 지식 공유가 팀 전체의 역량 향상에 도움이 되었습니다.\n체계적인 테스트 작성으로 코드 품질이 향상되었습니다.',

    problem:
      '성능 최적화에 대한 고려가 부족했습니다.\nAPI 에러 처리가 일관성 없게 구현되었습니다.\n접근성 가이드라인 준수가 미흡했습니다.\n문서화가 개발 속도를 따라가지 못했습니다.',

    try: '메모이제이션과 지연 로딩을 활용한 성능 최적화를 시도해보겠습니다.\n통일된 에러 처리 시스템을 구축하겠습니다.\nWCAG 가이드라인을 학습하여 접근성을 개선하겠습니다.\n개발과 동시에 문서를 작성하는 습관을 기르겠습니다.',
  },

  TIL: {
    today:
      'React의 useCallback과 useMemo 훅을 활용한 성능 최적화 기법을 학습했습니다.\n의존성 배열 관리와 메모이제이션의 적절한 사용 시점을 파악했습니다.\n실제 프로젝트에 적용하면서 렌더링 성능이 30% 향상되는 것을 확인했습니다.',

    insight:
      '성능 최적화는 무조건적으로 적용하는 것이 아니라, 실제 성능 측정을 통해 필요한 부분에만 적용해야 한다는 것을 깨달았습니다.\n과도한 최적화는 오히려 코드 복잡성을 증가시킬 수 있음을 배웠습니다.\n사용자 경험 관점에서 우선순위를 정하는 것이 중요함을 알았습니다.',

    learned:
      'React DevTools Profiler를 활용한 성능 분석 방법을 배웠습니다.\nReact Query를 통한 효율적인 서버 상태 관리 패턴을 학습했습니다.\nWeb Vitals 지표를 통한 객관적 성능 측정 방법을 익혔습니다.\nLighthouse를 활용한 종합적인 웹 성능 진단 기법을 습득했습니다.',
  },

  CSS: {
    continue:
      '컴포넌트별로 작은 단위의 테스트를 작성하는 습관을 계속 유지하겠습니다.\n코드 작성 전 충분한 설계를 고민하는 접근 방식을 지속하겠습니다.\n팀원들과의 적극적인 소통과 지식 공유 문화를 이어가겠습니다.\n사용자 피드백을 적극 수렴하여 개선하는 자세를 유지하겠습니다.',

    stop: '급하다는 이유로 타입 정의를 any로 처리하는 습관을 중단하겠습니다.\n에러 처리를 나중으로 미루는 습관을 그만두겠습니다.\n문서화를 소홀히 하는 태도를 개선하겠습니다.\n코드 리팩토링을 계속 미루는 습관을 없애겠습니다.',

    start:
      '페어 프로그래밍을 통한 실시간 코드 리뷰를 시작하겠습니다.\n성능 프로파일링 도구를 활용한 체계적인 최적화 작업을 도입하겠습니다.\n자동화된 테스트 환경 구축을 시작하겠습니다.\nCI/CD 파이프라인을 통한 지속적 통합 및 배포를 도입하겠습니다.',
  },

  // NONE은 Q&A 형식이므로 bullet point가 필요 없어서 그대로 유지
  NONE: {
    Q1: '이번 개발 기간 동안 가장 뿌듯했던 순간은?',
    A1: '복잡한 비즈니스 로직을 깔끔한 커스텀 훅으로 추상화해서 여러 컴포넌트에서 재사용할 수 있게 만든 순간이 가장 뿌듯했습니다.\n특히 기존에 중복되던 200줄이 넘는 코드를 50줄로 줄이면서도 가독성과 유지보수성을 크게 향상시킨 것이 큰 성취감을 주었습니다.\n팀원들이 "이제 이 기능 개발이 훨씬 쉬워졌다"고 말해줄 때 정말 보람찼습니다.',
    Q2: '예상보다 시간이 많이 걸린 작업과 그 이유는?',
    A2: 'TypeScript 타입 에러를 해결하는데 예상보다 오래 걸렸습니다.\n복잡한 제네릭 타입을 다루면서 타입 추론이 제대로 되지 않아 많은 시행착오를 겪었습니다.\n특히 외부 라이브러리와의 타입 호환성 문제로 2일 정도 소모했는데, 결국 타입 선언 파일을 직접 작성해서 해결했습니다.\n앞으로는 타입 설계를 더 신중하게 해야겠다고 느꼈습니다.',
    Q3: '팀원들과의 협업에서 배운 점은?',
    A3: '코드 리뷰에서 받은 피드백을 통해 더 나은 추상화 방법을 배웠습니다.\n다른 사람이 이해하기 쉬운 코드를 작성하는 것의 중요성을 깨달았습니다.\n특히 변수명과 함수명을 더 명확하게 짓는 것만으로도 코드의 가독성이 크게 향상된다는 것을 알았습니다.\n또한 PR 설명을 자세히 작성하는 것이 리뷰어의 이해를 돕고 더 나은 피드백을 받는 데 도움이 됨을 배웠습니다.',
  },
};

// 요청 데이터 (retroProjectId 추가)
export const mockGenerateAIRetroRequests: Record<
  string,
  GenerateAIRetroRequest
> = {
  KPT: {
    retroProjectId: 1,
    template: 'KPT',
    devlogIds: [1, 2, 3, 4, 5],
  },
  TIL: {
    retroProjectId: 1,
    template: 'TIL',
    devlogIds: [6, 7, 8],
  },
  CSS: {
    retroProjectId: 1,
    template: 'CSS',
    devlogIds: [2, 4, 9],
  },
  NONE: {
    retroProjectId: 1,
    template: 'NONE',
    devlogIds: [1, 5, 7, 10],
  },
};

// 저장 요청 데이터 (aiRetro → content)
export const mockCreateRetroRequests: Record<string, SaveRetroRequest> = {
  KPT: {
    retroProjectId: 1,
    title: '1주차 KPT 회고',
    description: '첫 번째 주차 개발 경험을 KPT 형식으로 정리한 회고입니다.',
    template: 'KPT',
    content: mockAIRetroContent.KPT,
  },
  TIL: {
    retroProjectId: 1,
    title: '2주차 TIL 회고',
    description: '두 번째 주차 학습 내용을 TIL 형식으로 정리한 회고입니다.',
    template: 'TIL',
    content: mockAIRetroContent.TIL,
  },
  CSS: {
    retroProjectId: 1,
    title: '3주차 CSS 회고',
    description:
      '세 번째 주차를 Continue-Stop-Start 형식으로 분석한 회고입니다.',
    template: 'CSS',
    content: mockAIRetroContent.CSS,
  },
  NONE: {
    retroProjectId: 1,
    title: '자유형 개인 회고',
    description: '자유로운 형식으로 작성한 개인 회고입니다.',
    template: 'NONE',
    content: mockAIRetroContent.NONE,
  },
};

// API 응답 구조 (template 필드 추가)
export const mockResponses = {
  devlogs: {
    message: '회고용 개발일지 목록 조회 성공',
    data: mockDevlogs,
  } as DevlogsResponse,

  aiRetroKPT: {
    message: 'AI 회고 초안 생성 완료',
    data: {
      template: 'KPT',
      aiRetro: mockAIRetroContent.KPT,
    },
  } as AIRetroResponse,

  aiRetroTIL: {
    message: 'AI 회고 초안 생성 완료',
    data: {
      template: 'TIL',
      aiRetro: mockAIRetroContent.TIL,
    },
  } as AIRetroResponse,

  aiRetroCSS: {
    message: 'AI 회고 초안 생성 완료',
    data: {
      template: 'CSS',
      aiRetro: mockAIRetroContent.CSS,
    },
  } as AIRetroResponse,

  aiRetroNONE: {
    message: 'AI 회고 초안 생성 완료',
    data: {
      template: 'NONE',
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
