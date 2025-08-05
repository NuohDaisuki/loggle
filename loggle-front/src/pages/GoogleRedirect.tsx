// pages/GoogleRedirect.tsx

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useUserStore } from '@/store/useUserStore';
import axiosInstance from '@/lib/axios';
import PageLoadingSpinner from '@/components/atoms/PageLoadingSpinner';

const GoogleRedirect = () => {
  const code = new URL(window.location.href).searchParams.get('code');

  const navigate = useNavigate();
  const { setUser } = useUserStore();

  useEffect(() => {
    const fetchUserInfo = async () => {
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

        const { isFirst, email, provider, providerId } = res.data;

        if (isFirst) {
          setUser({ email, provider, providerId });
          navigate('/extra-info');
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

    fetchUserInfo();
  }, [code]);

  return <PageLoadingSpinner />;
};

export default GoogleRedirect;
