import LandingTemplate from '@/components/templates/LandingTemplate';
import { useEffect } from 'react';
import { SEO } from '@/components/SEO';
import LandingCarousel from '@/components/organisms/LandingCarousel';
import userService from '@/services/userService';
import useUserStore from '@/store/useUserStore';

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


  return (
    <>
      <SEO title='랜딩 | Loggle' description='로글의 랜딩 페이지입니다.' />
      <LandingTemplate showIntroText={false} leftSlot={<LandingCarousel />} />
    </>
  );
};

export default Landing;
