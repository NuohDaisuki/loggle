// routes/auth.routes.ts 또는 controllers/auth.controller.ts

import express from 'express';
import axios from 'axios';
import jwt from 'jsonwebtoken';

const router = express.Router();

router.get('/auth/google/callback', async (req, res) => {
  const { code } = req.query;

  try {
    // 1. code → access_token 요청
    const tokenRes = await axios.post(
      'https://oauth2.googleapis.com/token',
      null,
      {
        params: {
          code,
          client_id: process.env.GOOGLE_CLIENT_ID,
          client_secret: process.env.GOOGLE_CLIENT_SECRET,
          redirect_uri: 'http://localhost:4000/auth/google/callback',
          grant_type: 'authorization_code',
        },
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      }
    );

    const accessToken = tokenRes.data.access_token;

    // 2. 사용자 정보 조회
    const userInfoRes = await axios.get(
      'https://www.googleapis.com/oauth2/v2/userinfo',
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );

    const userInfo = userInfoRes.data;

    // 3. JWT 발급
    const jwtToken = jwt.sign(
      { id: userInfo.id, name: userInfo.name, email: userInfo.email },
      process.env.JWT_SECRET!,
      {
        expiresIn: '1h',
      }
    );

    // 4. ✅ HttpOnly 쿠키로 설정
    res.cookie('token', jwtToken, {
      httpOnly: true,
      secure: true, // https 환경에서만 활성화
      sameSite: 'Lax',
      maxAge: 60 * 60 * 1000, // 1시간
    });

    // 5. 로그인 성공 후 프론트로 리디렉션
    res.redirect('http://localhost:5173/login/success');
  } catch (error) {
    console.error('구글 로그인 실패:', error);
    res.redirect('http://localhost:5173/login?error=google_login_failed');
  }
});

export default router;
