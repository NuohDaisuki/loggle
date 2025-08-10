import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  ogImage?: string;
  ogUrl?: string;
}

export const SEO = ({
  title = 'Loggle',
  description = '개발자의 Git 작업 내역을 기반으로 AI 질문에 답하며 손쉽게 개발일지를 작성하고, 팀 회고로 확장하는 기록 자동화 서비스',
  keywords = 'Loggle, 로글, 개발일지, 회고, Git, AI 기록, 개발자 협업, 개발 기록 자동화',
  ogImage = '/images/og-image.png', // 이미지는 그대로 유지
  ogUrl = 'loggle.ideasidus.dev', // 도메인 바뀐다면 수정 필요
}: SEOProps) => {
  return (
    <Helmet>
      {/* 기본 메타 태그 */}
      <title>{title}</title>
      <meta name='description' content={description} />
      <meta name='keywords' content={keywords} />

      {/* Open Graph 메타 태그 */}
      <meta property='og:title' content={title} />
      <meta property='og:description' content={description} />
      <meta property='og:image' content={ogImage} />
      <meta property='og:url' content={ogUrl} />
      <meta property='og:type' content='website' />

      {/* Twitter 카드 메타 태그 */}
      <meta name='twitter:card' content='summary_large_image' />
      <meta name='twitter:title' content={title} />
      <meta name='twitter:description' content={description} />
      <meta name='twitter:image' content={ogImage} />
    </Helmet>
  );
};
