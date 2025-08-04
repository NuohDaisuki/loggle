// import { HttpResponse, http } from 'msw';

// interface GoogleLoginResponse {
//   message: string;
//   data: {
//     accessToken: string;
//     refreshToken: string;
//     userId: number;
//     is_first: boolean;
//   };
// }

// export const exampleUsers: loginUser = {
//   user1: {
//     accessToken: 'access-token-user1',
//     refreshToken: 'refresh-token-user1',
//     userId: 1,
//     is_first: true,
//   },
//   user2: {
//     accessToken: 'access-token-user2',
//     refreshToken: 'refresh-token-user2',
//     userId: 2,
//     is_first: false,
//   },
// };

// const authHandler = [
//   http.post(
//     'http://localhost:8080/api/v1/auth/social/google',
//     async ({ request }) => {
//       const body = await request.json(); // { oauthToken: string }

//       const user = exampleUsers['user1'];

//       return HttpResponse.json({
//         message: '로그인 성공',
//         data: user,
//       });
//     }
//   ),
// ];

// export default authHandler;
