// import { http, HttpResponse } from 'msw';
// import type {
//   ApiEnvelope,
//   RetroProjectListItem,
//   RetroProjectDetail,
//   CreateRetroProjectDto,
//   InviteCreateResponse,
// } from '@/types/retroProject';

// const BASE = '/api/v1/retro-projects';

// // ------- 메모리 데이터 -------
// let seq = 3;
// const nowISO = (d: string) => new Date(d).toISOString();

// let PROJECTS: RetroProjectDetail[] = [
//   {
//     repoProjectId: 1,
//     ownerId: 101,
//     title: '로글 만들기 프로젝트(개인)',
//     isTeam: false,
//     createdAt: nowISO('2025-07-01'),
//     description: '개인 회고 프로젝트',
//   },
//   {
//     repoProjectId: 2,
//     ownerId: 201,
//     title: '로글 만들기 프로젝트(팀)',
//     isTeam: true,
//     createdAt: nowISO('2025-07-02'),
//     description: '팀 회고 프로젝트',
//   },
//   {
//     repoProjectId: 3,
//     ownerId: 101,
//     title: '나홀로 리팩토링',
//     isTeam: false,
//     createdAt: nowISO('2025-07-03'),
//   },
// ];

// // 임시 초대 토큰 → 프로젝트 매핑
// const INVITES = new Map<string, number>();

// // ------- 유틸 -------
// const envelope = <T>(message: string, data: T): ApiEnvelope<T> => ({
//   message,
//   data,
// });

// // ------- 핸들러 -------
// export const retroProjectsHandler = [
//   // 목록
//   http.get(BASE, () => {
//     const list: RetroProjectListItem[] = PROJECTS.map((p) => ({
//       repoProjectId: p.repoProjectId,
//       ownerId: p.ownerId,
//       title: p.title,
//       isTeam: p.isTeam,
//       createdAt: p.createdAt,
//     }));
//     return HttpResponse.json(envelope('회고 프로젝트 목록 조회 성공', list));
//   }),

//   // 생성
//   http.post(BASE, async ({ request }) => {
//     const body = (await request.json()) as CreateRetroProjectDto;
//     const id = ++seq;
//     const detail: RetroProjectDetail = {
//       repoProjectId: id,
//       ownerId: 999, // 로그인 유저라고 가정
//       title: body.title,
//       isTeam: !!body.isTeam,
//       createdAt: new Date().toISOString(),
//       description: body.description,
//     };
//     PROJECTS.unshift(detail);

//     // 프론트 UX를 위해 id를 반환 (백엔드가 null이면, 실제 적용 시엔 생성 후 목록/상세 재호출로 대체)
//     return HttpResponse.json(
//       envelope('회고 프로젝트 생성 성공', { retroProjectId: id })
//     );
//   }),

//   // 상세
//   http.get(`${BASE}/:id`, ({ params }) => {
//     const id = Number(params.id);
//     const proj = PROJECTS.find((p) => p.repoProjectId === id);
//     if (!proj) {
//       return new HttpResponse(
//         JSON.stringify(envelope('존재하지 않는 프로젝트', null)),
//         {
//           status: 404,
//         }
//       );
//     }
//     return HttpResponse.json(envelope('회고 프로젝트 상세 조회 성공', proj));
//   }),

//   // 수정
//   http.put(`${BASE}/:id`, async ({ params, request }) => {
//     const id = Number(params.id);
//     const body = (await request.json()) as Partial<
//       Pick<RetroProjectDetail, 'title' | 'description'>
//     >;
//     PROJECTS = PROJECTS.map((p) =>
//       p.repoProjectId === id ? { ...p, ...body } : p
//     );
//     return HttpResponse.json(envelope('회고 프로젝트 수정 성공', null));
//   }),

//   // 삭제
//   http.delete(`${BASE}/:id`, ({ params }) => {
//     const id = Number(params.id);
//     PROJECTS = PROJECTS.filter((p) => p.repoProjectId !== id);
//     return HttpResponse.json(envelope('회고 프로젝트 삭제 성공', null));
//   }),

//   // 초대 링크 생성
//   http.post(`${BASE}/:id/invite`, ({ params }) => {
//     const id = Number(params.id);
//     const token = Math.random().toString(36).slice(2);
//     INVITES.set(token, id);
//     const data: InviteCreateResponse = {
//       inviteUrl: `${location.origin}/join?token=${token}`,
//     };
//     return HttpResponse.json(envelope('초대 링크 생성 성공', data));
//   }),

//   // 초대로 참여
//   http.post(`${BASE}/invite`, async ({ request }) => {
//     const { inviteToken } = (await request.json()) as { inviteToken: string };
//     const pid = INVITES.get(inviteToken);
//     if (!pid) {
//       return new HttpResponse(
//         JSON.stringify(envelope('유효하지 않은 초대', null)),
//         {
//           status: 400,
//         }
//       );
//     }
//     return HttpResponse.json(
//       envelope('팀원 추가 완료', { retroProjectId: pid })
//     );
//   }),
// ];
