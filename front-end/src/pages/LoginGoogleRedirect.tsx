// pages/GoogleRedirect.tsx

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import PageLoadingSpinner from '@/components/atoms/PageLoadingSpinner';
import { SEO } from '@/components/SEO';
import useUserStore from '@/store/useUserStore';

const LoginGoogleRedirect = () => {
  const navigate = useNavigate();
  const { userInfo, setUserInfo } = useUserStore();

  useEffect(() => {
    const fetchAuthInfo = async () => {
      try {
        const searchParams = new URLSearchParams(window.location.search);
        
        const isFirst = searchParams.get('isFirst') === 'true';
        console.log('최종 isFirst boolean 값:', isFirst);
        
        if (isFirst) {
          toast.success('추가정보 입력창으로 이동합니다');
          navigate('/extra-info');
          return;
        }

        toast.success('로그인 성공!');
        navigate('/');
      } catch (err) {
        toast.error('구글 로그인 처리에 실패했습니다.');
        console.error('Google redirect error:', err);
        navigate('/landing');
      }
    };

    fetchAuthInfo();
  }, [navigate, setUserInfo]);

  // userInfo 상태 변경 감지용 (디버깅 목적)
  useEffect(() => {
    // console.log('업데이트된 user:', userInfo);
  }, [userInfo]);

  return (
    <>
      <SEO title='구글 로그인 | Loggle' description='구글 로그인 중입니다.' />
      <PageLoadingSpinner />
    </>
  );
};

export default LoginGoogleRedirect;
