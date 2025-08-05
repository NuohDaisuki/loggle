import { HttpResponse, http } from 'msw';

interface FirstLoginUser {
  email: string;
  provider: string;
  providerId: string;
  isFirst: true;
}

interface ExistingUser {
  isFirst: false;
}

type LoginUser = FirstLoginUser | ExistingUser;

export const exampleUsers: Record<string, LoginUser> = {
  user1: {
    email: 'firstuser@loggle.com',
    provider: 'google',
    providerId: '123456',
    isFirst: true,
  },
  user2: {
    isFirst: false,
  },
};

const authHandler = [
  http.post('/api/v1/auth/social/google', () => {
    const user = exampleUsers['user1'];

    return HttpResponse.json(user); // 바로 응답 본문 형태로 반환
  }),

  http.post('/api/v1/auth/social/complete', () => {
    return HttpResponse.json(
      { message: '최종 로그인 성공' },
      {
        status: 200,
        headers: {
          'Set-Cookie': 'Authorization=mock-access-token; HttpOnly; Path=/',
        },
      }
    );
  }),

  http.post('/api/v1/auth/refresh', () => {
    return HttpResponse.json(
      { message: 'jwt 토큰 재생성 성공' },
      {
        status: 200,
        headers: {
          'Set-Cookie': 'Authorization=mock-access-token; HttpOnly; Path=/',
        },
      }
    );
  }),
];

export default authHandler;
