// import { HttpResponse, http } from 'msw';
// import type {
//   DevlogPostRequest,
//   DevlogsGetItem,
//   DevlogsGetResponse,
//   DevlogDetailGetItem,
//   DevlogDetailGetResponse,
//   DevlogPutRequest,
//   DevlogFavoriteGetResponse,
// } from '@/types/devlog';
// import type {
//   // AiRequest,
//   AiPreviewItem,
//   AiPreviewResponse,
//   AiQuestionResponse,
//   AiRequest,
//   // AiPreviewResponse,
//   // AiQuestionResponse,
// } from '@/types/ai';
// import { exampleProjectDetails } from './projectHandler';

// // 개발일지 목록 더미 데이터
// export const exampleDevlogs: DevlogsGetItem[] = [
//   {
//     devlogProjectId: 1,
//     devlogId: 1,
//     title: 'React 상태관리 알아보기',
//     tags: ['React', '상태관리', 'Zustand'],
//     favorite: true,
//     createdAt: '2024-01-15T10:00:00Z',
//     updatedAt: '2024-01-15T10:00:00Z',
//   },
//   {
//     devlogProjectId: 1,
//     devlogId: 2,
//     title: 'Tailwind CSS 커스텀 변수 사용법',
//     tags: ['Tailwind', 'CSS', '디자인시스템'],
//     favorite: false,
//     createdAt: '2024-01-14T14:30:00Z',
//     updatedAt: '2024-01-14T14:30:00Z',
//   },
//   {
//     devlogProjectId: 2,
//     devlogId: 3,
//     title: 'TypeScript 기초 문법 정리',
//     tags: ['TypeScript', '타입', '기초'],
//     favorite: true,
//     createdAt: '2024-01-13T09:15:00Z',
//     updatedAt: '2024-01-13T09:15:00Z',
//   },
//   {
//     devlogProjectId: 2,
//     devlogId: 4,
//     title: 'React Query를 활용한 서버 상태 관리',
//     tags: ['React Query', '서버상태', 'API'],
//     favorite: false,
//     createdAt: '2024-01-12T16:45:00Z',
//     updatedAt: '2024-01-12T16:45:00Z',
//   },
//   {
//     devlogProjectId: 3,
//     devlogId: 5,
//     title: 'Vite와 ESLint 환경 구축',
//     tags: ['Vite', 'ESLint', '환경설정'],
//     favorite: false,
//     createdAt: '2024-01-11T11:20:00Z',
//     updatedAt: '2024-01-11T11:20:00Z',
//   },
//   {
//     devlogProjectId: 1,
//     devlogId: 6,
//     title: 'Next.js Dynamic Routing',
//     tags: ['Next.js', '라우팅', '동적라우팅'],
//     favorite: true,
//     createdAt: '2024-01-10T09:15:00Z',
//     updatedAt: '2024-01-10T09:15:00Z',
//   },
//   {
//     devlogProjectId: 2,
//     devlogId: 7,
//     title: 'JavaScript 비동기 처리 이해하기',
//     tags: ['JavaScript', '비동기', 'Promise'],
//     favorite: false,
//     createdAt: '2024-01-09T14:30:00Z',
//     updatedAt: '2024-01-09T14:30:00Z',
//   },
//   {
//     devlogProjectId: 1,
//     devlogId: 8,
//     title: 'React 컴포넌트 최적화 전략',
//     tags: ['React', '최적화', '성능'],
//     favorite: true,
//     createdAt: '2024-01-08T16:45:00Z',
//     updatedAt: '2024-01-08T16:45:00Z',
//   },
//   {
//     devlogProjectId: 3,
//     devlogId: 9,
//     title: 'Docker 컨테이너 기초',
//     tags: ['Docker', '컨테이너', 'DevOps'],
//     favorite: false,
//     createdAt: '2024-01-07T13:20:00Z',
//     updatedAt: '2024-01-07T13:20:00Z',
//   },
//   {
//     devlogProjectId: 4,
//     devlogId: 10,
//     title: 'React Native 네비게이션 설정',
//     tags: ['React Native', '네비게이션', '모바일'],
//     favorite: true,
//     createdAt: '2024-01-06T10:30:00Z',
//     updatedAt: '2024-01-06T10:30:00Z',
//   },
//   {
//     devlogProjectId: 5,
//     devlogId: 11,
//     title: '머신러닝 모델 학습 과정',
//     tags: ['머신러닝', 'AI', '모델학습'],
//     favorite: false,
//     createdAt: '2024-01-05T15:45:00Z',
//     updatedAt: '2024-01-05T15:45:00Z',
//   },
//   {
//     devlogProjectId: 6,
//     devlogId: 12,
//     title: '이더리움 스마트 컨트랙트 개발',
//     tags: ['블록체인', '이더리움', '스마트컨트랙트'],
//     favorite: true,
//     createdAt: '2024-01-04T12:15:00Z',
//     updatedAt: '2024-01-04T12:15:00Z',
//   },
//   {
//     devlogProjectId: 7,
//     devlogId: 13,
//     title: '데이터 시각화 차트 라이브러리 비교',
//     tags: ['데이터시각화', 'Chart.js', 'D3.js'],
//     favorite: false,
//     createdAt: '2024-01-03T09:40:00Z',
//     updatedAt: '2024-01-03T09:40:00Z',
//   },
//   {
//     devlogProjectId: 8,
//     devlogId: 14,
//     title: '소셜 로그인 구현하기',
//     tags: ['OAuth', '소셜로그인', '인증'],
//     favorite: true,
//     createdAt: '2024-01-02T14:25:00Z',
//     updatedAt: '2024-01-02T14:25:00Z',
//   },
//   {
//     devlogProjectId: 9,
//     devlogId: 15,
//     title: 'Unity 게임 개발 기초',
//     tags: ['Unity', '게임개발', 'C#'],
//     favorite: false,
//     createdAt: '2024-01-01T11:50:00Z',
//     updatedAt: '2024-01-01T11:50:00Z',
//   },
//   {
//     devlogProjectId: 10,
//     devlogId: 16,
//     title: '라즈베리파이 IoT 프로젝트',
//     tags: ['라즈베리파이', 'IoT', '센서'],
//     favorite: true,
//     createdAt: '2023-12-31T16:10:00Z',
//     updatedAt: '2023-12-31T16:10:00Z',
//   },
//   {
//     devlogProjectId: 11,
//     devlogId: 17,
//     title: 'AWS EC2 인스턴스 설정',
//     tags: ['AWS', 'EC2', '클라우드'],
//     favorite: false,
//     createdAt: '2023-12-30T13:35:00Z',
//     updatedAt: '2023-12-30T13:35:00Z',
//   },
//   {
//     devlogProjectId: 12,
//     devlogId: 18,
//     title: '웹 보안 취약점 분석',
//     tags: ['보안', 'XSS', 'CSRF'],
//     favorite: true,
//     createdAt: '2023-12-29T10:20:00Z',
//     updatedAt: '2023-12-29T10:20:00Z',
//   },
//   {
//     devlogProjectId: 13,
//     devlogId: 19,
//     title: '음성 인식 API 활용',
//     tags: ['음성인식', 'API', 'Google'],
//     favorite: false,
//     createdAt: '2023-12-28T15:55:00Z',
//     updatedAt: '2023-12-28T15:55:00Z',
//   },
//   {
//     devlogProjectId: 14,
//     devlogId: 20,
//     title: 'WebSocket 실시간 통신',
//     tags: ['WebSocket', '실시간통신', '소켓'],
//     favorite: true,
//     createdAt: '2023-12-27T12:30:00Z',
//     updatedAt: '2023-12-27T12:30:00Z',
//   },
//   {
//     devlogProjectId: 15,
//     devlogId: 21,
//     title: '마이크로서비스 아키텍처 설계',
//     tags: ['마이크로서비스', '아키텍처', '분산시스템'],
//     favorite: false,
//     createdAt: '2023-12-26T09:15:00Z',
//     updatedAt: '2023-12-26T09:15:00Z',
//   },
//   {
//     devlogProjectId: 1,
//     devlogId: 22,
//     title: 'GraphQL API 설계',
//     tags: ['GraphQL', 'API', '데이터쿼리'],
//     favorite: true,
//     createdAt: '2023-12-25T14:40:00Z',
//     updatedAt: '2023-12-25T14:40:00Z',
//   },
//   {
//     devlogProjectId: 2,
//     devlogId: 23,
//     title: 'Jest 테스트 코드 작성법',
//     tags: ['Jest', '테스트', 'TDD'],
//     favorite: false,
//     createdAt: '2023-12-24T11:25:00Z',
//     updatedAt: '2023-12-24T11:25:00Z',
//   },
//   {
//     devlogProjectId: 3,
//     devlogId: 24,
//     title: 'CI/CD 파이프라인 구축',
//     tags: ['CI/CD', 'GitHub Actions', '자동화'],
//     favorite: true,
//     createdAt: '2023-12-23T16:50:00Z',
//     updatedAt: '2023-12-23T16:50:00Z',
//   },
// ];

// // 개발일지 상세 정보 더미 데이터
// export const exampleDevlogDetails: Record<number, DevlogDetailGetItem> = {
//   1: {
//     devlogProjectId: 1,
//     devlogId: 1,
//     devlogProjectTitle: exampleProjectDetails[1].title,
//     title: 'React 상태관리 알아보기',
//     tags: ['React', '상태관리', 'Zustand'],
//     content: `# React 상태관리 알아보기

// ## 개요
// React에서 상태관리를 위한 다양한 방법들을 살펴보았습니다.

// ## 주요 내용

// ### 1. useState
// - 컴포넌트 내부 상태 관리
// - 간단한 상태에 적합

// ### 2. useContext
// - 전역 상태 공유
// - Props drilling 문제 해결

// ### 3. Zustand
// - 가벼운 상태 관리 라이브러리
// - 보일러플레이트 최소화

// ## 결론
// 프로젝트 규모에 따라 적절한 상태 관리 방법을 선택하는 것이 중요합니다.`,
//     favorite: true,
//     createdAt: '2024-01-15T10:00:00Z',
//     updatedAt: '2024-01-15T10:00:00Z',
//   },
//   2: {
//     devlogProjectId: 1,
//     devlogId: 2,
//     devlogProjectTitle: exampleProjectDetails[1].title,
//     title: 'Tailwind CSS 커스텀 변수 사용법',
//     tags: ['Tailwind', 'CSS', '디자인시스템'],
//     content: `# Tailwind CSS 커스텀 변수 사용법

// ## 개요
// Tailwind CSS에서 커스텀 변수를 정의하고 사용하는 방법을 정리했습니다.

// ## 주요 내용

// ### 1. CSS 변수 정의
// \`\`\`css
// :root {
//   --primary-color: #3b82f6;
//   --secondary-color: #64748b;
// }
// \`\`\`

// ### 2. Tailwind 설정
// \`\`\`js
// module.exports = {
//   theme: {
//     extend: {
//       colors: {
//         primary: 'var(--primary-color)',
//         secondary: 'var(--secondary-color)',
//       },
//     },
//   },
// }
// \`\`\`

// ## 결론
// 커스텀 변수를 활용하면 일관된 디자인 시스템을 구축할 수 있습니다.`,
//     favorite: false,
//     createdAt: '2024-01-14T14:30:00Z',
//     updatedAt: '2024-01-14T14:30:00Z',
//   },
//   3: {
//     devlogProjectId: 2,
//     devlogId: 3,
//     devlogProjectTitle: exampleProjectDetails[2].title,
//     title: 'TypeScript 기초 문법 정리',
//     tags: ['TypeScript', '타입', '기초'],
//     content: `# TypeScript 기초 문법 정리

// ## 개요
// TypeScript의 기본 문법과 타입 시스템에 대해 학습한 내용을 정리했습니다.

// ## 주요 내용

// ### 1. 기본 타입
// - string, number, boolean
// - array, tuple, enum

// ### 2. 인터페이스
// \`\`\`typescript
// interface User {
//   id: number;
//   name: string;
//   email: string;
// }
// \`\`\`

// ### 3. 제네릭
// \`\`\`typescript
// function identity<T>(arg: T): T {
//   return arg;
// }
// \`\`\`

// ## 결론
// TypeScript를 사용하면 런타임 에러를 컴파일 타임에 잡을 수 있습니다.`,
//     favorite: true,
//     createdAt: '2024-01-13T09:15:00Z',
//     updatedAt: '2024-01-13T09:15:00Z',
//   },
//   4: {
//     devlogProjectId: 2,
//     devlogId: 4,
//     devlogProjectTitle: exampleProjectDetails[2].title,
//     title: 'React Query를 활용한 서버 상태 관리',
//     tags: ['React Query', '서버상태', 'API'],
//     content: `# React Query를 활용한 서버 상태 관리

// ## 개요
// React Query를 사용하여 서버 상태를 효율적으로 관리하는 방법을 알아보았습니다.

// ## 주요 내용

// ### 1. 기본 사용법
// \`\`\`typescript
// const { data, isLoading, error } = useQuery('todos', fetchTodos);
// \`\`\`

// ### 2. 뮤테이션
// \`\`\`typescript
// const mutation = useMutation(addTodo, {
//   onSuccess: () => {
//     queryClient.invalidateQueries('todos');
//   },
// });
// \`\`\`

// ### 3. 캐싱
// - 자동 캐싱 및 백그라운드 업데이트
// - 낙관적 업데이트

// ## 결론
// React Query를 사용하면 서버 상태 관리를 훨씬 효율적으로 할 수 있습니다.`,
//     favorite: false,
//     createdAt: '2024-01-12T16:45:00Z',
//     updatedAt: '2024-01-12T16:45:00Z',
//   },
//   5: {
//     devlogProjectId: 3,
//     devlogId: 5,
//     devlogProjectTitle: exampleProjectDetails[3].title,
//     title: 'Vite와 ESLint 환경 구축',
//     tags: ['Vite', 'ESLint', '환경설정'],
//     content: `# Vite와 ESLint 환경 구축

// ## 개요
// Vite를 사용한 개발 환경 구축과 ESLint 설정에 대해 정리했습니다.

// ## 주요 내용

// ### 1. Vite 설치
// \`\`\`bash
// npm create vite@latest my-project -- --template react-ts
// \`\`\`

// ### 2. ESLint 설정
// \`\`\`json
// {
//   "extends": [
//     "eslint:recommended",
//     "@typescript-eslint/recommended"
//   ]
// }
// \`\`\`

// ### 3. 개발 서버 실행
// \`\`\`bash
// npm run dev
// \`\`\`

// ## 결론
// Vite와 ESLint를 함께 사용하면 빠르고 안정적인 개발 환경을 구축할 수 있습니다.`,
//     favorite: false,
//     createdAt: '2024-01-11T11:20:00Z',
//     updatedAt: '2024-01-11T11:20:00Z',
//   },
// };

// // 즐겨찾기 목록 더미 데이터
// export const exampleFavorites: DevlogFavoriteGetResponse = {
//   message: '즐겨찾기 목록 조회 성공',
//   data: {
//     devlogId: 1,
//     title: 'React 상태관리 알아보기',
//     tags: ['React', '상태관리', 'Zustand'],
//   },
// };

// // AI 요약/질문 더미 데이터
// export const exampleAiPreview: AiPreviewItem = {
//   summary: '이 개발일지는 React 상태관리에 대한 포괄적인 가이드를 제공합니다. useState부터 Zustand까지 다양한 상태 관리 방법을 비교 분석하고, 각각의 장단점과 사용 사례를 자세히 설명합니다.',
//   questions: [
//     'React에서 상태관리를 선택할 때 고려해야 할 요소는 무엇인가요?',
//     'Zustand와 Redux의 주요 차이점은 무엇인가요?',
//     '성능 최적화를 위한 상태관리 전략은 어떻게 수립해야 하나요?',
//   ],
//   tags: ['React', '상태관리', 'Zustand'],
// };

// // 개발일지 핸들러
// const devlogsHandler = [
//   // 개발일지 목록 조회 (전체)
//   http.get('/api/v1/devlogs', () => {
//     const response: DevlogsGetResponse = {
//       message: '개발일지 목록 조회 성공',
//       data: exampleDevlogs,
//     };
//     return HttpResponse.json(response);
//   }),

//   // 프로젝트별 개발일지 목록 조회
//   http.get('/api/v1/devlogs/project/:projectId', ({ params }) => {
//     const projectId = Number(params.projectId);
    
//     if (isNaN(projectId)) {
//       return HttpResponse.json(
//         {
//           message: '유효하지 않은 프로젝트 ID입니다.',
//           error: 'VALIDATION_ERROR',
//         },
//         { status: 400 }
//       );
//     }

//     const projectDevlogs = exampleDevlogs.filter(
//       devlog => devlog.devlogProjectId === projectId
//     );

//     const response: DevlogsGetResponse = {
//       message: '프로젝트별 개발일지 목록 조회 성공',
//       data: projectDevlogs,
//     };
//     return HttpResponse.json(response);
//   }),

//   // 개발일지 상세 조회
//   http.get('/api/v1/devlogs/:devlogId', ({ params }) => {
//     const devlogId = Number(params.devlogId);
//     const devlogDetail = exampleDevlogDetails[devlogId];

//     if (!devlogDetail) {
//       return HttpResponse.json(
//         {
//           message: '개발일지를 찾을 수 없습니다.',
//           error: 'NOT_FOUND',
//         },
//         { status: 404 }
//       );
//     }

//     const response: DevlogDetailGetResponse = {
//       message: '개발일지 상세 조회 성공',
//       data: devlogDetail,
//     };
//     return HttpResponse.json(response);
//   }),

//   // 개발일지 생성
//   http.post('/api/v1/devlogs', async ({ request }) => {
//     try {
//       const body = await request.json() as DevlogPostRequest;
      
//       // 유효성 검사
//       if (!body.devlogProjectId || !body.title || !body.content) {
//         return HttpResponse.json(
//           {
//             message: '필수 필드가 누락되었습니다.',
//             error: 'VALIDATION_ERROR',
//           },
//           { status: 400 }
//         );
//       }

//       // 새로운 개발일지 ID 생성
//       const newDevlogId = Math.max(...exampleDevlogs.map(d => d.devlogId)) + 1;
      
//       // 새로운 개발일지 아이템 생성
//       const newDevlog: DevlogsGetItem = {
//         devlogProjectId: body.devlogProjectId,
//         devlogId: newDevlogId,
//         title: body.title,
//         tags: body.tags,
//         favorite: false,
//         createdAt: new Date().toISOString(),
//         updatedAt: new Date().toISOString(),
//       };

//       // 목록에 추가
//       exampleDevlogs.unshift(newDevlog); // 최신순으로 정렬

//              // 상세 정보도 생성
//        const newDevlogDetail: DevlogDetailGetItem = {
//          devlogProjectId: body.devlogProjectId,
//          devlogId: newDevlogId,
//          devlogProjectTitle: exampleProjectDetails[body.devlogProjectId]?.title || `Project ${body.devlogProjectId}`,
//          title: body.title,
//          tags: body.tags,
//          content: body.content,
//          favorite: false,
//          createdAt: new Date().toISOString(),
//          updatedAt: new Date().toISOString(),
//        };

//       exampleDevlogDetails[newDevlogId] = newDevlogDetail;

//       return HttpResponse.json(
//         {
//           message: '개발일지 생성 성공',
//           data: newDevlog,
//         },
//         { status: 201 }
//       );
//     } catch (error) {
//       return HttpResponse.json(
//         {
//           message: '개발일지 생성 중 오류가 발생했습니다.',
//           error: 'INTERNAL_ERROR',
//         },
//         { status: 500 }
//       );
//     }
//   }),

//   // 개발일지 수정
//   http.put('/api/v1/devlogs/:devlogId', async ({ params, request }) => {
//     try {
//       const devlogId = Number(params.devlogId);
//       const body = await request.json() as DevlogPutRequest;

//       // 개발일지 존재 여부 확인
//       const existingDevlog = exampleDevlogs.find(d => d.devlogId === devlogId);
//       if (!existingDevlog) {
//         return HttpResponse.json(
//           {
//             message: '개발일지를 찾을 수 없습니다.',
//             error: 'NOT_FOUND',
//           },
//           { status: 404 }
//         );
//       }

//       // 유효성 검사
//       if (!body.title || !body.content) {
//         return HttpResponse.json(
//           {
//             message: '필수 필드가 누락되었습니다.',
//             error: 'VALIDATION_ERROR',
//           },
//           { status: 400 }
//         );
//       }

//       // 목록 업데이트
//       existingDevlog.title = body.title;
//       existingDevlog.tags = body.tags;
//       existingDevlog.updatedAt = new Date().toISOString();

//       // 상세 정보도 업데이트
//       if (exampleDevlogDetails[devlogId]) {
//         exampleDevlogDetails[devlogId].title = body.title;
//         exampleDevlogDetails[devlogId].content = body.content;
//         exampleDevlogDetails[devlogId].tags = body.tags;
//         exampleDevlogDetails[devlogId].updatedAt = new Date().toISOString();
//       }

//       return HttpResponse.json(
//         {
//           message: '개발일지 수정 성공',
//           data: existingDevlog,
//         }
//       );
//     } catch (error) {
//       return HttpResponse.json(
//         {
//           message: '개발일지 수정 중 오류가 발생했습니다.',
//           error: 'INTERNAL_ERROR',
//         },
//         { status: 500 }
//       );
//     }
//   }),

//   // 개발일지 삭제
//   http.delete('/api/v1/devlogs/:devlogId', ({ params }) => {
//     const devlogId = Number(params.devlogId);
    
//     // 개발일지 존재 여부 확인
//     const devlogIndex = exampleDevlogs.findIndex(d => d.devlogId === devlogId);
//     if (devlogIndex === -1) {
//       return HttpResponse.json(
//         {
//           message: '개발일지를 찾을 수 없습니다.',
//           error: 'NOT_FOUND',
//         },
//         { status: 404 }
//       );
//     }

//     // 개발일지 삭제
//     exampleDevlogs.splice(devlogIndex, 1);
//     delete exampleDevlogDetails[devlogId];

//     return HttpResponse.json(
//       {
//         message: '개발일지 삭제 성공',
//       },
//       { status: 200 }
//     );
//   }),

//   // AI 첫 요약/질문 생성
//   http.post('/api/v1/devlogs/ai-preview', async ({ request }) => {
//     try {
//       const body = await request.json() as AiRequest;

//       // 유효성 검사
//       if (!body.devlogProjectId) {
//         return HttpResponse.json(
//           {
//             message: '프로젝트 ID가 필요합니다.',
//             error: 'VALIDATION_ERROR',
//           },
//           { status: 400 }
//         );
//       }

//       // 인위적 지연으로 로딩 확인
//       await new Promise((resolve) => setTimeout(resolve, 4000));

//       const response: AiPreviewResponse = {
//         message: 'AI 요약/질문 생성 성공',
//         data: exampleAiPreview,
//       };

//       return HttpResponse.json(response);
//     } catch (error) {
//       return HttpResponse.json(
//         {
//           message: 'AI 요약/질문 생성 중 오류가 발생했습니다.',
//           error: 'INTERNAL_ERROR',
//         },
//         { status: 500 }
//       );
//     }
//   }),

//   // AI 추가 질문 생성
//   http.post('/api/v1/devlogs/questions', async ({ request }) => {
//     try {
//       const body = await request.json() as AiRequest;

//       // 유효성 검사
//       if (!body.devlogProjectId) {
//         return HttpResponse.json(
//           {
//             message: '프로젝트 ID가 필요합니다.',
//             error: 'VALIDATION_ERROR',
//           },
//           { status: 400 }
//         );
//       }

//       const response: AiQuestionResponse = {
//         message: 'AI 추가 질문 생성 성공',
//         data: {
//           question: '이 개발 과정에서 가장 어려웠던 부분은 무엇이었고, 어떻게 해결하셨나요?',
//         },
//       };

//       return HttpResponse.json(response);
//     } catch (error) {
//       return HttpResponse.json(
//         {
//           message: 'AI 추가 질문 생성 중 오류가 발생했습니다.',
//           error: 'INTERNAL_ERROR',
//         },
//         { status: 500 }
//       );
//     }
//   }),

//   // 즐겨찾기 목록 조회
//   http.get('/api/v1/favorites', () => {
//     return HttpResponse.json(exampleFavorites);
//   }),

//   // 즐겨찾기 추가
//   http.post('/api/v1/favorites/:devlogId', ({ params }) => {
//     try {
//       const devlogId = Number(params.devlogId); // 개발일지 ID

//       // 유효성 검사
//       if (!devlogId) {
//         return HttpResponse.json(
//           {
//             message: '개발일지 ID가 필요합니다.',
//             error: 'VALIDATION_ERROR',
//           },
//           { status: 400 }
//         );
//       }

//       // 개발일지 존재 여부 확인
//       const devlog = exampleDevlogs.find(d => d.devlogId === devlogId);
//       if (!devlog) {
//         return HttpResponse.json(
//           {
//             message: '개발일지를 찾을 수 없습니다.',
//             error: 'NOT_FOUND',
//           },
//           { status: 404 }
//         );
//       }

//       // 즐겨찾기 상태 변경
//       devlog.favorite = true;
//       if (exampleDevlogDetails[devlogId]) {
//         exampleDevlogDetails[devlogId].favorite = true;
//       }

//       return HttpResponse.json(
//         {
//           message: '즐겨찾기 추가 성공',
//         },
//         { status: 200 }
//       );
//     } catch (error) {
//       return HttpResponse.json(
//         {
//           message: '즐겨찾기 추가 중 오류가 발생했습니다.',
//           error: 'INTERNAL_ERROR',
//         },
//         { status: 500 }
//       );
//     }
//   }),

//   // 즐겨찾기 제거
//   http.delete('/api/v1/favorites/:devlogId', ({ params }) => {
//     const devlogId = Number(params.devlogId);
    
//     // 개발일지 존재 여부 확인
//     const devlog = exampleDevlogs.find(d => d.devlogId === devlogId);
//     if (!devlog) {
//       return HttpResponse.json(
//         {
//           message: '개발일지를 찾을 수 없습니다.',
//           error: 'NOT_FOUND',
//         },
//         { status: 404 }
//       );
//     }

//     // 즐겨찾기 상태 변경
//     devlog.favorite = false;
//     if (exampleDevlogDetails[devlogId]) {
//       exampleDevlogDetails[devlogId].favorite = false;
//     }

//     return HttpResponse.json(
//       {
//         message: '즐겨찾기 제거 성공',
//       },
//       { status: 200 }
//     );
//   }),
// ];

// export default devlogsHandler;
