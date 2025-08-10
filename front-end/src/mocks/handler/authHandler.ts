import { HttpResponse, http } from 'msw';

interface FirstLoginAuth {
  email: string;
  provider: string;
  providerId: string;
  isFirst: true;
}

interface ExistingAuth {
  isFirst: false;
}

type LoginAuth = FirstLoginAuth | ExistingAuth;

export const exampleAuths: Record<string, LoginAuth> = {
  auth1: {
    email: 'firstauth@loggle.com',
    provider: 'google',
    providerId: '123456',
    isFirst: true,
  },
  auth2: {
    isFirst: false,
  },
};

const authHandler = [

  http.post('/api/v1/auth/logout', () => {
    return HttpResponse.json({ message: '로그아웃 성공' }, { status: 200 });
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
