import { HttpResponse, http } from 'msw';

interface LoginUser {
  email: string;
  nickname: string;
  profile: string;
}

// 🔹 사용자 예시 데이터
export const exampleUsers: Record<string, LoginUser> = {
  user1: {
    email: 'user1@loggle.com',
    nickname: '사용자1',
    profile: 'https://example.com/profile1.png',
  },
  user2: {
    email: 'user2@loggle.com',
    nickname: '사용자2',
    profile: 'https://example.com/profile2.png',
  },
};

const authHandler = [
  // GET: 회원 정보 조회
  http.get('/api/v1/users', () => {
    const user = exampleUsers['user1']; // 임시 사용자

    return HttpResponse.json({
      message: '회원 정보 조회 성공',
      data: user,
    });
  }),

  // PATCH: 회원 정보 수정
  http.patch('/api/v1/users', async ({ request }) => {
    const body = (await request.json()) as Partial<{
      nickname: string;
      profile: string;
    }>; // nickname, profile을 모두 선택 속성(optional) 으로 처리

    const user = exampleUsers['user1'];

    // 조건부 수정
    if (body.nickname !== undefined) {
      user.nickname = body.nickname;
    }

    if (body.profile !== undefined) {
      user.profile = body.profile;
    }

    return HttpResponse.json({
      message: '회원 정보 수정 완료',
      data: {
        nickname: user.nickname,
        profile: user.profile,
      },
    });
  }),

  // DELETE: 회원 정보 삭제
  http.delete('/api/v1/users', () => {
    // 예시로 user1 삭제 처리 (실제로는 비워만 둠)
    return HttpResponse.json({
      message: '회원 정보 삭제 완료',
      data: null,
    });
  }),
];

export default authHandler;
