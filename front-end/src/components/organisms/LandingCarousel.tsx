import React, { useState } from 'react';
import { Button } from '@/components/atoms/Button';
import LoginForm from '@/components/organisms/LoginForm';

const LandingCarousel: React.FC = () => {
  const [isLogin, setIsLogin] = useState(false);

  return (
    <div className='relative w-full h-full overflow-hidden'>
      <div
        className='flex h-full transition-transform duration-500 ease-out'
        style={{ transform: `translateX(${isLogin ? '-100%' : '0%'})` }}
      >
        {/* Slide 1: Landing content */}
        <section className='min-w-full h-full flex flex-col'>
          <img
            src='/textlogo.svg'
            alt='Loggle Logo'
            className='w-[8rem] mb-4 cursor-pointer'
          />
          <div className='text-left'>
            <h1 className='text-4xl lg:text-5xl font-bold tracking-tight text-gray-900 mb-3 lg:mb-4 leading-tight'>
              <span className='block'>개발한 만큼,</span>
              <span className='block'>
                <span className='font-extrabold bg-yellow-400 px-1 rounded'>
                  로글
                </span>
                로 남기세요.
              </span>
            </h1>
            <p className='text-sm lg:text-base text-gray-600 leading-relaxed'>
              기록 습관을 만드는 가장 가벼운 방법,
              <br />
              개발자의 일일 회고 메이트.
            </p>
          </div>
          <div className='mt-auto pt-4'>
            <Button
              color='tertiary'
              size='md'
              width='full'
              onClick={() => setIsLogin(true)}
              className='bg-primary hover:bg-primary-dark text-white py-[0.5rem]'
            >
              <span className='text-[0.875rem]'>시작하기</span>
            </Button>
          </div>
        </section>

        {/* Slide 2: Login content */}
        <section className='min-w-full h-full flex flex-col'>
          <div
            className='flex items-center gap-2 text-gray-600 text-sm mb-2 cursor-pointer select-none'
            onClick={() => setIsLogin(false)}
          >
            <span className='text-lg'>←</span>
            <span>뒤로 가기</span>
          </div>
          <div className='flex-1 flex flex-col'>
            <div className='text-left'>
              <h1 className='text-4xl lg:text-5xl font-bold tracking-tight text-gray-900 mb-3 lg:mb-4 leading-tight'>
                <span className='block'>환영해요!</span>
                <span className='block'>
                  <span className='font-extrabold bg-yellow-400 px-1 rounded'>
                    로글
                  </span>
                  과 함께 하실 준비가 되었나요?
                </span>
              </h1>
              <p className='text-sm lg:text-base text-gray-600 leading-relaxed'>
                기록 습관을 만드는 가장 가벼운 방법,
                <br />
                개발자의 일일 회고 메이트.
              </p>
            </div>
            <div className='mt-auto pt-4'>
              <LoginForm embedded={true} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default LandingCarousel;
