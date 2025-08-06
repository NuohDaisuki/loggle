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
        // 백엔드가 쿼리파라미터로 사용자 정보 전달
        const searchParams = new URLSearchParams(window.location.search);

        const isFirst = searchParams.get('isFirst') === 'true';

        if (isFirst) {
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
