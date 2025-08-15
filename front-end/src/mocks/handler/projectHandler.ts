// import type {
//   ProjectItem,
//   ProjectGetResponse,
//   ProjectPostPutRequest,
//   ProjectDetailItem,
//   ProjectDetailGetResponse,
//   ProjectMarkdownRequest,
//   ProjectMarkdownResponse,
// } from '@/types/project';
// import { HttpResponse, http } from 'msw';

// // 프로젝트 목록 조회용 더미 데이터
// export const exampleProjects: ProjectItem[] = [
//   {
//     devlogProjectId: 1,
//     title: 'DevLog 프로젝트',
//     description: '개발일지 작성 및 관리 시스템',
//     createdAt: '2024-01-15T10:00:00Z',
//     updatedAt: '2024-01-20T14:30:00Z',
//   },
//   {
//     devlogProjectId: 2,
//     title: '포트폴리오 웹사이트',
//     description: '개인 포트폴리오 웹사이트 개발',
//     createdAt: '2024-01-10T09:00:00Z',
//     updatedAt: '2024-01-18T16:45:00Z',
//   },
//   {
//     devlogProjectId: 3,
//     title: 'E-commerce 플랫폼',
//     description: '온라인 쇼핑몰 플랫폼 개발',
//     createdAt: '2024-01-05T11:20:00Z',
//     updatedAt: '2024-01-15T13:15:00Z',
//   },
//   {
//     devlogProjectId: 4,
//     title: '모바일 앱 개발',
//     description: 'React Native를 활용한 모바일 앱',
//     createdAt: '2024-01-01T08:30:00Z',
//     updatedAt: '2024-01-12T10:20:00Z',
//   },
//   {
//     devlogProjectId: 5,
//     title: 'AI 챗봇 서비스',
//     description: '머신러닝 기반 챗봇 서비스 개발',
//     createdAt: '2023-12-28T15:45:00Z',
//     updatedAt: '2024-01-08T12:00:00Z',
//   },
//   {
//     devlogProjectId: 6,
//     title: '블록체인 DApp',
//     description: '이더리움 기반 탈중앙화 애플리케이션',
//     createdAt: '2023-12-20T14:00:00Z',
//     updatedAt: '2024-01-05T09:15:00Z',
//   },
//   {
//     devlogProjectId: 7,
//     title: '데이터 분석 대시보드',
//     description: '실시간 데이터 시각화 대시보드',
//     createdAt: '2023-12-15T11:30:00Z',
//     updatedAt: '2024-01-02T16:45:00Z',
//   },
//   {
//     devlogProjectId: 8,
//     title: '소셜 미디어 앱',
//     description: '사용자 간 소통을 위한 소셜 플랫폼',
//     createdAt: '2023-12-10T13:20:00Z',
//     updatedAt: '2023-12-28T10:30:00Z',
//   },
//   {
//     devlogProjectId: 9,
//     title: '게임 개발 프로젝트',
//     description: 'Unity를 활용한 2D 게임 개발',
//     createdAt: '2023-12-05T09:45:00Z',
//     updatedAt: '2023-12-25T14:20:00Z',
//   },
//   {
//     devlogProjectId: 10,
//     title: 'IoT 스마트홈 시스템',
//     description: '라즈베리파이 기반 스마트홈 제어 시스템',
//     createdAt: '2023-11-30T16:15:00Z',
//     updatedAt: '2023-12-20T11:40:00Z',
//   },
//   {
//     devlogProjectId: 11,
//     title: '클라우드 인프라 구축',
//     description: 'AWS를 활용한 클라우드 인프라 설계',
//     createdAt: '2023-11-25T10:30:00Z',
//     updatedAt: '2023-12-15T13:50:00Z',
//   },
//   {
//     devlogProjectId: 12,
//     title: '보안 취약점 스캐너',
//     description: '웹 애플리케이션 보안 취약점 자동 탐지',
//     createdAt: '2023-11-20T12:00:00Z',
//     updatedAt: '2023-12-10T15:25:00Z',
//   },
//   {
//     devlogProjectId: 13,
//     title: '음성 인식 AI',
//     description: '딥러닝 기반 음성 인식 및 변환 시스템',
//     createdAt: '2023-11-15T08:45:00Z',
//     updatedAt: '2023-12-05T12:10:00Z',
//   },
//   {
//     devlogProjectId: 14,
//     title: '실시간 채팅 서비스',
//     description: 'WebSocket을 활용한 실시간 채팅 애플리케이션',
//     createdAt: '2023-11-10T14:20:00Z',
//     updatedAt: '2023-11-30T09:35:00Z',
//   },
//   {
//     devlogProjectId: 15,
//     title: 'API 게이트웨이',
//     description: '마이크로서비스 아키텍처를 위한 API 게이트웨이',
//     createdAt: '2023-11-05T11:10:00Z',
//     updatedAt: '2023-11-25T16:55:00Z',
//   },
// ];

// // 프로젝트 상세 조회용 더미 데이터
// export const exampleProjectDetails: Record<number, ProjectDetailItem> = {
//   1: {
//     devlogProjectId: 1,
//     title: 'DevLog 프로젝트',
//     description: '개발일지 작성 및 관리 시스템',
//     lastDevlogAt: '2024-01-20T14:30:00Z',
//     lastCommitAt: '2024-01-20T16:00:00Z',
//     repositories: [
//       {
//         url: 'https://github.com/user/devlog-project',
//         type: 'GITHUB',
//       },
//       {
//         url: 'https://gitlab.com/user/devlog-backend',
//         type: 'GITLAB',
//       },
//     ],
//     isWrittenToday: true,
//   },
//   2: {
//     devlogProjectId: 2,
//     title: '포트폴리오 웹사이트',
//     description: '개인 포트폴리오 웹사이트 개발',
//     lastDevlogAt: '2024-01-18T16:45:00Z',
//     lastCommitAt: '2024-01-19T09:30:00Z',
//     repositories: [
//       {
//         url: 'https://github.com/user/portfolio-website',
//         type: 'GITHUB',
//       },
//     ],
//     isWrittenToday: false,
//   },
//   3: {
//     devlogProjectId: 3,
//     title: 'E-commerce 플랫폼',
//     description: '온라인 쇼핑몰 플랫폼 개발',
//     lastDevlogAt: '2024-01-15T13:15:00Z',
//     lastCommitAt: '2024-01-16T11:20:00Z',
//     repositories: [
//       {
//         url: 'https://github.com/user/ecommerce-frontend',
//         type: 'GITHUB',
//       },
//       {
//         url: 'https://github.com/user/ecommerce-backend',
//         type: 'GITHUB',
//       },
//     ],
//     isWrittenToday: false,
//   },
//   4: {
//     devlogProjectId: 4,
//     title: '모바일 앱 개발',
//     description: 'React Native를 활용한 모바일 앱',
//     lastDevlogAt: '2024-01-12T10:20:00Z',
//     lastCommitAt: '2024-01-13T14:15:00Z',
//     repositories: [
//       {
//         url: 'https://github.com/user/mobile-app',
//         type: 'GITHUB',
//       },
//     ],
//     isWrittenToday: false,
//   },
//   5: {
//     devlogProjectId: 5,
//     title: 'AI 챗봇 서비스',
//     description: '머신러닝 기반 챗봇 서비스 개발',
//     lastDevlogAt: '2024-01-08T12:00:00Z',
//     lastCommitAt: '2024-01-09T16:30:00Z',
//     repositories: [
//       {
//         url: 'https://github.com/user/ai-chatbot',
//         type: 'GITHUB',
//       },
//     ],
//     isWrittenToday: false,
//   },
//   6: {
//     devlogProjectId: 6,
//     title: '블록체인 DApp',
//     description: '이더리움 기반 탈중앙화 애플리케이션',
//     lastDevlogAt: '2024-01-05T09:15:00Z',
//     lastCommitAt: '2024-01-06T13:45:00Z',
//     repositories: [
//       {
//         url: 'https://github.com/user/blockchain-dapp',
//         type: 'GITHUB',
//       },
//     ],
//     isWrittenToday: false,
//   },
//   7: {
//     devlogProjectId: 7,
//     title: '데이터 분석 대시보드',
//     description: '실시간 데이터 시각화 대시보드',
//     lastDevlogAt: '2024-01-02T16:45:00Z',
//     lastCommitAt: '2024-01-03T10:20:00Z',
//     repositories: [
//       {
//         url: 'https://github.com/user/data-dashboard',
//         type: 'GITHUB',
//       },
//     ],
//     isWrittenToday: false,
//   },
//   8: {
//     devlogProjectId: 8,
//     title: '소셜 미디어 앱',
//     description: '사용자 간 소통을 위한 소셜 플랫폼',
//     lastDevlogAt: '2023-12-28T10:30:00Z',
//     lastCommitAt: '2023-12-29T14:15:00Z',
//     repositories: [
//       {
//         url: 'https://github.com/user/social-media-app',
//         type: 'GITHUB',
//       },
//     ],
//     isWrittenToday: false,
//   },
//   9: {
//     devlogProjectId: 9,
//     title: '게임 개발 프로젝트',
//     description: 'Unity를 활용한 2D 게임 개발',
//     lastDevlogAt: '2023-12-25T14:20:00Z',
//     lastCommitAt: '2023-12-26T11:30:00Z',
//     repositories: [
//       {
//         url: 'https://github.com/user/game-project',
//         type: 'GITHUB',
//       },
//     ],
//     isWrittenToday: false,
//   },
//   10: {
//     devlogProjectId: 10,
//     title: 'IoT 스마트홈 시스템',
//     description: '라즈베리파이 기반 스마트홈 제어 시스템',
//     lastDevlogAt: '2023-12-20T11:40:00Z',
//     lastCommitAt: '2023-12-21T09:25:00Z',
//     repositories: [
//       {
//         url: 'https://github.com/user/iot-smarthome',
//         type: 'GITHUB',
//       },
//     ],
//     isWrittenToday: false,
//   },
//   11: {
//     devlogProjectId: 11,
//     title: '클라우드 인프라 구축',
//     description: 'AWS를 활용한 클라우드 인프라 설계',
//     lastDevlogAt: '2023-12-15T13:50:00Z',
//     lastCommitAt: '2023-12-16T16:40:00Z',
//     repositories: [
//       {
//         url: 'https://github.com/user/cloud-infrastructure',
//         type: 'GITHUB',
//       },
//     ],
//     isWrittenToday: false,
//   },
//   12: {
//     devlogProjectId: 12,
//     title: '보안 취약점 스캐너',
//     description: '웹 애플리케이션 보안 취약점 자동 탐지',
//     lastDevlogAt: '2023-12-10T15:25:00Z',
//     lastCommitAt: '2023-12-11T12:10:00Z',
//     repositories: [
//       {
//         url: 'https://github.com/user/security-scanner',
//         type: 'GITHUB',
//       },
//     ],
//     isWrittenToday: false,
//   },
//   13: {
//     devlogProjectId: 13,
//     title: '음성 인식 AI',
//     description: '딥러닝 기반 음성 인식 및 변환 시스템',
//     lastDevlogAt: '2023-12-05T12:10:00Z',
//     lastCommitAt: '2023-12-06T15:35:00Z',
//     repositories: [
//       {
//         url: 'https://github.com/user/speech-recognition-ai',
//         type: 'GITHUB',
//       },
//     ],
//     isWrittenToday: false,
//   },
//   14: {
//     devlogProjectId: 14,
//     title: '실시간 채팅 서비스',
//     description: 'WebSocket을 활용한 실시간 채팅 애플리케이션',
//     lastDevlogAt: '2023-11-30T09:35:00Z',
//     lastCommitAt: '2023-12-01T13:20:00Z',
//     repositories: [
//       {
//         url: 'https://github.com/user/realtime-chat',
//         type: 'GITHUB',
//       },
//     ],
//     isWrittenToday: false,
//   },
//   15: {
//     devlogProjectId: 15,
//     title: 'API 게이트웨이',
//     description: '마이크로서비스 아키텍처를 위한 API 게이트웨이',
//     lastDevlogAt: '2023-11-25T16:55:00Z',
//     lastCommitAt: '2023-11-26T10:45:00Z',
//     repositories: [
//       {
//         url: 'https://github.com/user/api-gateway',
//         type: 'GITHUB',
//       },
//     ],
//     isWrittenToday: false,
//   },
// };

// // 프로젝트 핸들러
// const projectHandler = [
//   // 프로젝트 목록 조회
//   http.get('/api/v1/devlog-projects', () => {
//     const response: ProjectGetResponse = {
//       message: '프로젝트 목록 조회 성공',
//       data: exampleProjects,
//     };
//     return HttpResponse.json(response);
//   }),

//   // 프로젝트 상세 조회
//   http.get('/api/v1/devlog-projects/:projectId', ({ params }) => {
//     const projectId = Number(params.projectId);
//     const projectDetail = exampleProjectDetails[projectId];

//     if (!projectDetail) {
//       return HttpResponse.json(
//         {
//           message: '프로젝트를 찾을 수 없습니다.',
//           error: 'NOT_FOUND',
//         },
//         { status: 404 }
//       );
//     }

//     const response: ProjectDetailGetResponse = {
//       message: '프로젝트 상세 조회 성공',
//       data: projectDetail,
//     };
//     return HttpResponse.json(response);
//   }),

//   // 프로젝트 생성
//   http.post('/api/v1/devlog-projects', async ({ request }) => {
//     try {
//       const body = await request.json() as ProjectPostPutRequest;
      
//       // 유효성 검사
//       if (!body.title || !body.description || !body.repositories) {
//         return HttpResponse.json(
//           {
//             message: '필수 필드가 누락되었습니다.',
//             error: 'VALIDATION_ERROR',
//           },
//           { status: 400 }
//         );
//       }

//       // 새로운 프로젝트 ID 생성 (실제로는 서버에서 생성)
//       const newProjectId = Math.max(0, ...exampleProjects.map(p => p.devlogProjectId)) + 1;
      
//       // 새로운 프로젝트 아이템 생성
//       const newProject: ProjectItem = {
//         devlogProjectId: newProjectId,
//         title: body.title,
//         description: body.description,
//         createdAt: new Date().toISOString(),
//         updatedAt: new Date().toISOString(),
//       };

//       // 더미 데이터에 추가 (실제로는 데이터베이스에 저장)
//       exampleProjects.push(newProject);

//       // 새로운 프로젝트 상세 정보 생성
//       const newProjectDetail: ProjectDetailItem = {
//         devlogProjectId: newProjectId,
//         title: body.title,
//         description: body.description,
//         lastDevlogAt: new Date().toISOString(),
//         lastCommitAt: new Date().toISOString(),
//         repositories: body.repositories,
//         isWrittenToday: false,
//       };

//       exampleProjectDetails[newProjectId] = newProjectDetail;

//       return HttpResponse.json(
//         {
//           message: '프로젝트 생성 성공',
//           data: newProject,
//         },
//         { status: 201 }
//       );
//     } catch (error) {
//       return HttpResponse.json(
//         {
//           message: '프로젝트 생성 중 오류가 발생했습니다.',
//           error: 'INTERNAL_ERROR',
//         },
//         { status: 500 }
//       );
//     }
//   }),

//   // 프로젝트 수정
//   http.put('/api/v1/devlog-projects/:projectId', async ({ params, request }) => {
//     try {
//       const projectId = Number(params.projectId);
//       const body = await request.json() as ProjectPostPutRequest;

//       // 프로젝트 존재 여부 확인
//       const existingProject = exampleProjects.find(p => p.devlogProjectId === projectId);
//       if (!existingProject) {
//         return HttpResponse.json(
//           {
//             message: '프로젝트를 찾을 수 없습니다.',
//             error: 'NOT_FOUND',
//           },
//           { status: 404 }
//         );
//       }

//       // 유효성 검사
//       if (!body.title || !body.description || !body.repositories) {
//         return HttpResponse.json(
//           {
//             message: '필수 필드가 누락되었습니다.',
//             error: 'VALIDATION_ERROR',
//           },
//           { status: 400 }
//         );
//       }

//       // 프로젝트 정보 업데이트
//       existingProject.title = body.title;
//       existingProject.description = body.description;
//       existingProject.updatedAt = new Date().toISOString();

//       // 상세 정보도 업데이트
//       if (exampleProjectDetails[projectId]) {
//         exampleProjectDetails[projectId].title = body.title;
//         exampleProjectDetails[projectId].description = body.description;
//         exampleProjectDetails[projectId].repositories = body.repositories;
//       }

//       return HttpResponse.json(
//         {
//           message: '프로젝트 수정 성공',
//           data: existingProject,
//         }
//       );
//     } catch (error) {
//       return HttpResponse.json(
//         {
//           message: '프로젝트 수정 중 오류가 발생했습니다.',
//           error: 'INTERNAL_ERROR',
//         },
//         { status: 500 }
//       );
//     }
//   }),

//   // 프로젝트 삭제
//   http.delete('/api/v1/devlog-projects/:projectId', ({ params }) => {
//     const projectId = Number(params.projectId);
    
//     // 프로젝트 존재 여부 확인
//     const projectIndex = exampleProjects.findIndex(p => p.devlogProjectId === projectId);
//     if (projectIndex === -1) {
//       return HttpResponse.json(
//         {
//           message: '프로젝트를 찾을 수 없습니다.',
//           error: 'NOT_FOUND',
//         },
//         { status: 404 }
//       );
//     }

//     // 프로젝트 삭제
//     exampleProjects.splice(projectIndex, 1);
//     delete exampleProjectDetails[projectId];

//     return HttpResponse.json(
//       {
//         message: '프로젝트 삭제 성공',
//       },
//       { status: 200 }
//     );
//   }),

//   // 블로그용 마크다운 생성
//   http.post('/api/v1/markdown', async ({ request }) => {
//     try {
//       const body = await request.json() as ProjectMarkdownRequest;

//       // 유효성 검사
//       if (!body.devlogIds || !Array.isArray(body.devlogIds) || body.devlogIds.length === 0) {
//         return HttpResponse.json(
//           {
//             message: '개발일지 ID가 필요합니다.',
//             error: 'VALIDATION_ERROR',
//           },
//           { status: 400 }
//         );
//       }

//       // 마크다운 콘텐츠 생성 (실제로는 서버에서 개발일지 데이터를 기반으로 생성)
//       const markdownContent = `# 개발일지 모음

// ## 생성된 마크다운

// 선택된 개발일지 ID: ${body.devlogIds.join(', ')}

// ### 요약
// 이 마크다운은 선택된 개발일지들을 기반으로 생성되었습니다.

// ### 개발일지 목록
// ${body.devlogIds.map(id => `- 개발일지 #${id}`).join('\n')}

// ### 생성 정보
// - 생성일시: ${new Date().toISOString()}
// - 총 개발일지 수: ${body.devlogIds.length}개

// ---
// *이 문서는 자동으로 생성되었습니다.*`;

//       const response: ProjectMarkdownResponse = {
//         message: '마크다운 생성 성공',
//         data: {
//           content: markdownContent,
//         },
//       };

//       return HttpResponse.json(response);
//     } catch (error) {
//       return HttpResponse.json(
//         {
//           message: '마크다운 생성 중 오류가 발생했습니다.',
//           error: 'INTERNAL_ERROR',
//         },
//         { status: 500 }
//       );
//     }
//   }),
// ];

// export default projectHandler;