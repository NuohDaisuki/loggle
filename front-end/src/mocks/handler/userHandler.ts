// import { http, HttpResponse } from 'msw';
// import type {
//   UserGetResponse,
//   UserStampResponse,
//   UserStampItem,
// } from '@/types/user';
// import type { GitGetResponse, GitGetItem } from '@/types/git';
// import { exampleDevlogs } from './devlogsHandler';

// // In-memory DB
// let user: UserGetResponse = {
//   message: '사용자 조회 성공',
//   data: {
//     email: 'gildongloggle@gmail.com',
//     nickname: '홍길동',
//     profile: null,
//   },
// };

// // devlogsHandler의 더미데이터와 일치하도록 생성
// let stamps: UserStampItem[] = exampleDevlogs.map((d) => ({
//   devlogId: d.devlogId,
//   createdAt: d.createdAt,
// }));

// let gitTokens: GitGetItem[] = [
//   {
//     tokenId: 1,
//     type: 'GITHUB',
//     accessToken: 'ghp_example_token_1234',
//     name: 'main',
//   },
//   {
//     tokenId: 2,
//     type: 'GITLAB',
//     accessToken: 'glp_example_token_abcd',
//     name: 'secondary',
//   },
// ];

// export const userHandler = [
//   // 사용자 조회
//   http.get('/api/v1/users', () => {
//     return HttpResponse.json<UserGetResponse>(user);
//   }),

//   // 사용자 수정 (multipart)
//   http.patch('/api/v1/users', async ({ request }) => {
//     console.log('🔥 사용자 API 핸들러 실행됨!');
//     try {
//       // 간단히 닉네임만 처리 (파일은 생략)
//       const contentType = request.headers.get('content-type') || '';
//       if (contentType.includes('multipart/form-data')) {
//         // 실제 파싱은 생략하고 닉네임만 임의로 반영
//         user = {
//           ...user,
//           data: { ...user.data, nickname: user.data.nickname },
//         };
//       }
//       return HttpResponse.json({ message: '사용자 수정 성공' });
//     } catch {
//       return HttpResponse.json({ message: '실패' }, { status: 500 });
//     }
//   }),

//   // 회원 탈퇴
//   http.delete('/api/v1/users', () => {
//     user = {
//       message: '사용자 조회 성공',
//       data: { email: '', nickname: '', profile: null },
//     };
//     stamps = [];
//     gitTokens = [];
//     return HttpResponse.json({ message: '회원 탈퇴 성공' });
//   }),

//   // 로그아웃
//   http.post('/api/v1/auth/logout', () => {
//     return HttpResponse.json({ message: '로그아웃 성공' });
//   }),

//   // 토큰 재생성
//   http.post('/api/v1/auth/refresh', () => {
//     return HttpResponse.json({ message: '토큰 재생성 성공' });
//   }),

//   // 스탬프 조회
//   http.get('/api/v1/stamp/my', () => {
//     const response: UserStampResponse = {
//       message: '스탬프 조회 성공',
//       data: stamps,
//     };
//     return HttpResponse.json(response);
//   }),

//   // 깃 토큰 조회
//   http.get('/api/v1/git', () => {
//     const response: GitGetResponse = {
//       message: '깃 토큰 조회 성공',
//       data: gitTokens,
//     };
//     return HttpResponse.json(response);
//   }),

//   // 깃 토큰 등록
//   http.post('/api/v1/git', async ({ request }) => {
//     const body = (await request.json()) as any;
//     const newId = (gitTokens.at(-1)?.tokenId ?? 0) + 1;
//     const newItem: GitGetItem = {
//       tokenId: newId,
//       type: body.type,
//       accessToken: body.accessToken,
//       name: body.name,
//     };
//     gitTokens.push(newItem);
//     return HttpResponse.json(
//       { message: '깃 토큰 등록 성공', data: newItem },
//       { status: 201 }
//     );
//   }),

//   // 깃 토큰 수정
//   http.patch('/api/v1/git/:gitId', async ({ params, request }) => {
//     const gitId = Number(params.gitId);
//     const body = (await request.json()) as Record<string, any>;
//     const idx = gitTokens.findIndex((g) => g.tokenId === gitId);
//     if (idx === -1) {
//       return HttpResponse.json({ message: 'NOT_FOUND' }, { status: 404 });
//     }
//     gitTokens[idx] = { ...gitTokens[idx], ...(body || {}) } as GitGetItem;
//     return HttpResponse.json({ message: '깃 토큰 수정 성공' });
//   }),

//   // 깃 토큰 삭제
//   http.delete('/api/v1/git/:gitId', ({ params }) => {
//     const gitId = Number(params.gitId);
//     gitTokens = gitTokens.filter((g) => g.tokenId !== gitId);
//     return HttpResponse.json({ message: '깃 토큰 삭제 성공' });
//   }),
// ];

// export default userHandler;
