// src/components/organisms/LoadingScreen.tsx
import React from 'react';
import { Spinner } from '@/components/atoms/Spinner';

type LoadingType = 'initial' | 'additional' | 'saving' | 'analyzing'; // 쉽게 확장 가능

interface LoadingScreenProps {
  type?: LoadingType;
  icon?: string;
  message1?: string;
  message2?: string;
  subtitle?: string;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  type = 'initial',
  icon,
  message1,
  message2,
  subtitle = '잠시만 기다려주세요...',
}) => {
  // 타입에 따른 기본값 설정 - 여기서만 관리!
  const getDefaults = () => {
    switch (type) {
      case 'initial':
        return {
          icon: icon || '🤖',
          message1: message1 || '커밋 내용을 불러오는 중이에요',
          message2: message2 || 'AI가 요약과 질문을 생성하는 중이에요',
        };
      case 'additional':
        return {
          icon: icon || '💡',
          message1: message1 || '새로운 질문을 추가로 생성하는 중이에요',
        };
      case 'saving':
        return {
          icon: icon || '💾',
          message1: message1 || '개발일지를 저장하고 있어요',
          message2: message2 || '데이터베이스에 안전하게 저장 중이에요',
        };
      case 'analyzing':
        return {
          icon: icon || '⚡',
          message1: message1 || '코드를 분석하고 있어요',
          message2: message2 || '패턴과 개선점을 찾고 있어요',
        };
      default:
        return {
          icon: icon || '🤖',
          message1: message1 || '처리 중입니다',
          message2: message2 || '잠시만 기다려주세요',
        };
    }
  };

  const defaults = getDefaults();

  return (
    <div className='fixed inset-0 bg-base-white/90 backdrop-blur-sm flex flex-col items-center justify-center z-50'>
      <div className='text-center'>
        <div className='text-4xl mb-6'>{defaults.icon}</div>
        <p className='text-lg font-medium text-base-foreground mb-2'>
          {defaults.message1}
        </p>
        {defaults.message2 && (
          <p className='text-lg font-medium text-base-foreground mb-8'>
            {defaults.message2}
          </p>
        )}

        <div className='flex justify-center mb-4'>
          <Spinner size='large' color='primary' />
        </div>

        <p className='text-sm text-base-muted'>{subtitle}</p>
      </div>
    </div>
  );
};
