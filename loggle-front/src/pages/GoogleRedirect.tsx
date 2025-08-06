// pages/GoogleRedirect.tsx

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import PageLoadingSpinner from '@/components/atoms/PageLoadingSpinner';
import { SEO } from '@/components/SEO';
import useUserStore from '@/store/useUserStore';
import axiosInstance from '@/lib/axios';

const GoogleRedirect = () => {
  const navigate = useNavigate();
  const { userInfo, setUserInfo } = useUserStore();

  useEffect(() => {
    const fetchAuthInfo = async () => {
      try {
        // 백엔드가 쿼리파라미터로 사용자 정보 전달
        const searchParams = new URLSearchParams(window.location.search);

        const res = await axiosInstance.get(
          'http://localhost:8080/api/v1/users'
        );
        console.log(res.data);
        setUserInfo(res.data.data); // 백엔드 응답이 { message, data: {...} } 형식이라고 가정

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
  }, [navigate, setUserInfo]);

  // auth 상태 변경 감지용 (디버깅 목적)
  useEffect(() => {
    console.log('업데이트된 user:', userInfo);
  }, [userInfo]);

  return (
    <>
      <SEO title='구글 로그인 | Loggle' description='구글 로그인 중입니다.' />
      <PageLoadingSpinner />
    </>
  );
};

export default GoogleRedirect;
