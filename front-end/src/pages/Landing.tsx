import LandingTemplate from '@/components/templates/LandingTemplate';
import { Button } from '@/components/atoms/Button';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { toast } from 'react-toastify';
import { AxiosError } from 'axios';
import { SEO } from '@/components/SEO';
<<<<<<< Updated upstream

const Landing = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // 랜딩 페이지로 접근 시, 토큰 삭제
    sessionStorage.removeItem('user-auth-storage');
  }, []);

  const handleStart = async () => {
    try {
      navigate('/login');
    } catch (error) {
      // console.error('페이지 이동 실패:', error);
      if (error instanceof Error) {
        if (error.message === '서버 연결 실패') {
          toast.error('잠시 후 다시 시도해주세요.');
          return;
        }
        if (error.message === 'UNAUTHORIZED') {
          navigate('/login');
          return;
        }
      }
      if ((error as AxiosError)?.response?.status === 400) {
        toast.error('잘못된 접근입니다.');
        return;
      }
      // 그 외의 모든 에러는 에러 페이지로 이동
      navigate('/error');
    }
  };
=======
import LandingCarousel from '@/components/organisms/LandingCarousel';
import useUserStore from '@/store/useUserStore';
import userService from '@/services/userService';
import { useEffect } from 'react';

const Landing = () => {
  const { setUserInfo } = useUserStore();

  // 랜딩 페이지 접근 시 항상 로그아웃 시도 (쿠키 제거는 서버에서 처리)
  useEffect(() => {
    let cancelled = false;
    userService.logout(
      () => {
        if (cancelled) return;
        setUserInfo(null);
        // 이미 /landing 이므로 추가 리다이렉트 불필요
      },
      (error) => {
        if (cancelled) return;
        // 비로그인/실패 케이스도 무시하고 랜딩 유지
        console.error('랜딩 페이지 접근 시 로그아웃 실패:', error);
      }
    );
    return () => {
      cancelled = true;
    };
  }, [setUserInfo]);
>>>>>>> Stashed changes

  return (
    <>
      <SEO title='랜딩 | Loggle' description='로글의 랜딩 페이지입니다.' />
      <LandingTemplate showIntroText={true}>
        <Button
          color='tertiary'
          size='lg'
          width='long'
          onClick={handleStart}
          className='mt-[0.0625rem] lg:mt-[3rem] h-[2.5rem] lg:h-[3rem] bg-primary hover:bg-primary-dark text-white cursor-pointer'
        >
          <span className='text-[1.25rem] lg:text-[1rem]'>시작하기</span>
        </Button>
      </LandingTemplate>
    </>
  );
};

export default Landing;
