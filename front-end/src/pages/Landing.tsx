import LandingTemplate from '@/components/templates/LandingTemplate';
import { SEO } from '@/components/SEO';
import LandingCarousel from '@/components/organisms/LandingCarousel';
import useUserStore from '@/store/useUserStore';

const Landing = () => {
  const { userInfo, clearUserInfo } = useUserStore();
  if (userInfo) {
    clearUserInfo();
  }

  return (
    <>
      <SEO title='랜딩 | Loggle' description='로글의 랜딩 페이지입니다.' />
      <LandingTemplate showIntroText={false} leftSlot={<LandingCarousel />} />
    </>
  );
};

export default Landing;
