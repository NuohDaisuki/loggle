import React from 'react';
import { useNavigate } from 'react-router-dom';
import BackGroundAnimation from '../atoms/BackGroundAnimation';
import landingImg from '../../assets/landingImg.png';

interface LandingTemplateProps {
  children?: React.ReactNode;
  showIntroText?: boolean;
  leftSlot?: React.ReactNode;
}

const LandingTemplate: React.FC<LandingTemplateProps> = ({
  children,
  showIntroText = true,
  leftSlot,
}) => {
  const navigate = useNavigate();

  const handleLogoClick = () => {
    navigate('/landing');
  };

  return (
    <div className='w-full h-screen bg-base-muted-30 animate-wave-bg relative overflow-hidden'>
      {/* 여기서만 적용될 부드러운 위아래 둥실둥실 애니메이션 */}
      <style>
        {`
          @keyframes float {
            0%, 100% {
              transform: translateY(0px);
            }
            50% {
              transform: translateY(-15px);
            }
          }
          .animate-float {
            animation: float 4s ease-in-out infinite;
          }
        `}
      </style>

      <BackGroundAnimation />
      <div className='w-full h-screen flex flex-col lg:flex-row relative z-10'>
        {/* 모바일 레이아웃 */}
        <div className='lg:hidden flex flex-col h-screen overflow-y-auto'>
          <div className='flex-1 flex flex-col items-start justify-start p-[1.25rem] bg-white/80 backdrop-blur-xl rounded-3xl m-4 shadow-2xl box-border min-h-[calc(100vh-2rem)] max-h-[calc(100vh-2rem)] overflow-hidden'>
            <div className='w-full max-w-md mx-auto flex flex-col items-start gap-5 px-3 h-full justify-between py-5'>
              {leftSlot ? (
                leftSlot
              ) : (
                <>
                  {showIntroText && (
                    <div className='text-left'>
                      <h1 className='text-3xl font-semibold tracking-tight text-gray-900 mb-3 leading-tight'>
                        <span className='block'>개발한 만큼,</span>
                        <span className='block'>
                          <span className='font-bold bg-yellow-400 px-1 rounded'>
                            로글
                          </span>
                          로 남기세요.
                        </span>
                      </h1>
                      <p className='text-sm text-gray-600 leading-relaxed'>
                        기록 습관을 만드는 가장 가벼운 방법,
                        <br />
                        개발자의 일일 회고 메이트.
                      </p>
                    </div>
                  )}
                  {showIntroText && (
                    <div className='w-full flex justify-start mt-auto pb-2'>
                      {children}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* 데스크톱 레이아웃 (왼쪽 영역) */}
        <div className='hidden lg:flex lg:w-[36%]'>
          <div className='w-full h-full flex flex-col items-start justify-start p-[1.25rem] bg-white/80 backdrop-blur-xl rounded-3xl m-8 shadow-2xl box-border min-h-[calc(100vh-4rem)] max-h-[calc(100vh-4rem)] overflow-hidden'>
            <div className='w-full max-w-lg mx-auto flex flex-col items-start gap-5 px-5 md:px-6 lg:px-8 h-full justify-between py-7'>
              {leftSlot ? (
                leftSlot
              ) : (
                <>
                  {showIntroText && (
                    <>
                      <img
                        src='/textlogo.svg'
                        alt='Loggle Logo'
                        className='w-[9rem] mb-5 cursor-pointer'
                        onClick={handleLogoClick}
                      />
                      <div className='text-left'>
                        <h1 className='text-5xl font-semibold tracking-tight text-gray-900 mb-4 leading-tight'>
                          <span className='block'>개발한 만큼,</span>
                          <span className='block'>
                            <span className='font-bold bg-yellow-400 px-1 rounded'>
                              로글
                            </span>
                            로 남기세요.
                          </span>
                        </h1>
                        <p className='text-base text-gray-600 leading-relaxed'>
                          기록 습관을 만드는 가장 가벼운 방법,
                          <br />
                          개발자의 일일 회고 메이트.
                        </p>
                      </div>
                    </>
                  )}
                  {showIntroText && (
                    <div className='w-full mt-auto pb-3 flex justify-start'>
                      {children}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* 데스크톱 레이아웃 (오른쪽 영역) */}
        <div className='hidden lg:flex lg:w-[64%]'>
          <div className='w-full h-full flex items-center justify-center relative mt-20'>
            <img
              src={landingImg}
              alt='Landing'
              className='
                object-contain w-full h-auto
                -translate-y-6 md:-translate-y-10 xl:-translate-y-14
                animate-float
              '
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingTemplate;
