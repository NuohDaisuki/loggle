import React from 'react';

interface RetroProgressProps {
  currentStep: 'setup' | 'generated' | 'editing';
}

export const RetroProgress: React.FC<RetroProgressProps> = ({
  currentStep,
}) => {
  return (
    <div className='bg-base-white rounded-xl p-6 mb-6 shadow-sm'>
      <div className='flex items-center space-x-4'>
        <div
          className={`flex items-center ${currentStep === 'setup' ? 'text-primary' : 'text-base-muted'}`}
        >
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              currentStep === 'setup'
                ? 'bg-primary text-white'
                : 'bg-base-muted-30'
            }`}
          >
            1
          </div>
          <span className='ml-2 font-medium'>회고 작성</span>
        </div>
        <div className='flex-1 h-0.5 bg-base-muted-30'></div>
        <div
          className={`flex items-center ${currentStep === 'generated' ? 'text-primary' : 'text-base-muted'}`}
        >
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              currentStep === 'generated'
                ? 'bg-primary text-white'
                : 'bg-base-muted-30'
            }`}
          >
            2
          </div>
          <span className='ml-2 font-medium'>AI 생성 & 저장</span>
        </div>
      </div>
    </div>
  );
};
