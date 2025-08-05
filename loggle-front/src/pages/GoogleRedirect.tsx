// pages/GoogleRedirect.tsx

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuthStore } from '@/store/useAuthStore';
import axiosInstance from '@/lib/axios';
import PageLoadingSpinner from '@/components/atoms/PageLoadingSpinner';

const GoogleRedirect = () => {
  const code = new URL(window.location.href).searchParams.get('code');

  const navigate = useNavigate();
  const { auth, setAuth } = useAuthStore();

  useEffect(() => {
    const fetchAuthInfo = async () => {
      if (!code) {
        toast.error('구글 로그인 코드가 없습니다.');
        navigate('/login');
        return;
      }

      try {
        // 실제 백엔드 연결 시 사용: 쿼리파라미터로 받은 code를 백엔드로 전달
        // const res = await axiosInstance.post('/auth/social/google', {
        //   code,
        //   redirectUri: import.meta.env.VITE_GOOGLE_REDIRECT_URI,
        // });
        const res = await axiosInstance.post('/auth/social/google'); //실제 백엔드 연결 시 주석처리
        console.log(res.data);
        const { isFirst, email, provider, providerId } = res.data;

        if (isFirst) {
          setAuth({ email, provider, providerId });
          toast.success('추가정보 입력창으로 이동합니다');
          // 상태 반영 기다렸다가 이동
          setTimeout(() => {
            navigate('/extra-info');
          }, 0);
        } else {
          toast.success('로그인 성공!');
          navigate('/');
        }
      } catch (err) {
        toast.error('구글 로그인 처리에 실패했습니다.');
        console.error('Google redirect error:', err);
        navigate('/login');
      }
    };

    fetchAuthInfo();
  }, [code, navigate, setAuth]);

  // auth 상태 변경 감지용 (디버깅 목적)
  useEffect(() => {
    if (auth?.email) {
      console.log('업데이트된 auth:', auth);
    }
  }, [auth]);

  return <PageLoadingSpinner />;
};

export default GoogleRedirect;
