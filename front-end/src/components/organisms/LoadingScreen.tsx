// src/components/organisms/LoadingScreen.tsx
import React from 'react';
import CatRunnerGame from '@/components/atoms/CatRunnerGame';
import catGitImage from '@/assets/catGit.png';
import Lottie from 'lottie-react';
import loadingAnimation from '@/assets/animations/loadingAni.json';

type LoadingType = 'initial' | 'additional' | 'saving' | 'analyzing';

interface LoadingScreenProps {
  type?: LoadingType;
  message1?: string;
  message2?: string;
  subtitle?: string;
  gameHeight?: number;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  type = 'initial',
  message1,
  message2,
  subtitle = '잠시만 기다려주세요...',
  gameHeight = 160,
}) => {
  const getDefaults = () => {
    switch (type) {
      case 'initial':
        return {
          message1:
            message1 ||
            '로그냥이 당신의 깃에서 커밋내역을 열심히 가져오고 있어요!',
          message2: message2 || '다 가져오면 요약과 질문도 만들어 줄게요',
        };
      case 'additional':
        return {
          message1: message1 || '새로운 질문을 추가로 생성하는 중이에요',
        };
      case 'saving':
        return {
          message1: message1 || '개발일지를 저장하고 있어요',
          message2: message2 || '데이터베이스에 안전하게 저장 중이에요',
        };
      case 'analyzing':
        return {
          message1: message1 || '코드를 분석하고 있어요',
          message2: message2 || '패턴과 개선점을 찾고 있어요',
        };
      default:
        return {
          message1: message1 || '처리 중입니다',
          message2: message2 || '잠시만 기다려주세요',
        };
    }
  };

  const defaults = getDefaults();

  const renderImage = () => {
    if (type === 'initial') {
      return (
        <div className='mt-5 relative'>
          <Lottie
            animationData={loadingAnimation}
            className='w-35 h-35 mx-auto mb-4 opacity-80 absolute bottom-[40px] right-[calc(50%-10px)]'
            loop={true}
          />
          <img
            src={catGitImage}
            alt='Cat Git'
            className='w-40 mx-auto mb-5 relative'
          />
        </div>
      );
    }
    if (type === 'additional') {
      return (
        <div className='relative'>
          <Lottie
            animationData={loadingAnimation}
            className='w-70 h-70 mx-auto mb-4 opacity-30 -ml-1'
            loop={true}
          />
          <img
            src={catGitImage}
            alt='Cat Git'
            className='w-52 absolute bottom-0 left-1/2 transform -translate-x-1/2 ml-1'
          />
        </div>
      );
    }
    return null;
  };

  return (
    <div className='fixed inset-0 bg-base-white/90 backdrop-blur-sm flex items-center justify-center z-50'>
      <div className='w-full max-w-2xl mx-4'>
        <div className='bg-white/90 border border-gray-200 rounded-2xl shadow-sm p-6'>
          {/* 로딩 메시지 */}
          <div className='text-center mb-6'>
            {renderImage()}
            <p className='text-lg font-medium text-base-foreground'>
              {defaults.message1}
            </p>
            {defaults.message2 && (
              <p className='text-lg font-medium text-base-foreground mt-1'>
                {defaults.message2}
              </p>
            )}
          </div>

          {/* 고양이 러너 게임 */}
          <div className='rounded-xl border border-gray-100 bg-white p-3 mb-4'>
            <CatRunnerGame height={gameHeight} />
          </div>

          {/* 하단 안내문 */}
          <p className='text-sm text-base-muted text-center'>{subtitle}</p>
        </div>
      </div>
    </div>
  );
};
