import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '@/components/atoms/Icon';
import Lottie from 'lottie-react';
import LandingMan from '../atoms/landingManAnimation';
// import notebookImage from "../../assets/notebook.svg";

interface LandingTemplateProps {
  children?: React.ReactNode;
  showIntroText?: boolean;
}

const LandingTemplate: React.FC<LandingTemplateProps> = ({
  children,
  showIntroText = true,
}) => {
  const navigate = useNavigate();

  const handleLogoClick = () => {
    navigate('/landing');
  };

  return (
    <div className='w-full h-screen bg-base-muted-30 animate-wave-bg'>
      <div className='w-full h-screen flex flex-col lg:flex-row'>
        {/* 모바일 레이아웃 */}
        <div className='lg:hidden flex flex-col h-screen overflow-y-auto'>
          <div className='flex-1 flex flex-col items-center justify-center p-[1.5rem]'>
            {/* <img
              src='/favicon.svg'
              alt='Loggle Logo'
              className='w-[60%] max-w-[17.5rem] mb-[3rem] cursor-pointer'
              onClick={handleLogoClick}
            /> */}
            {showIntroText && (
              <div className='text-center mb-[2rem]'>
                <h1 className='text-[1.5rem] font-bold text-gray-800 mb-[0.5rem]'>
                  "개발한 만큼, 로글로 남기세요."
                </h1>
                <p className='text-[1rem] text-gray-600'>
                  기록 습관을 만드는 가장 가벼운 방법,
                  <br />
                  개발자의 일일 회고 메이트.
                </p>
              </div>
            )}
            {children}
          </div>
        </div>

        {/* 데스크톱 레이아웃 (왼쪽 영역) */}
        <div className='hidden lg:flex flex-1'>
          <div className='w-full flex flex-col items-center justify-center p-[1.5rem]'>
            {showIntroText && (
              <>
                <img
                  src='/textlogo.svg'
                  alt='Loggle Logo'
                  className='w-[40%] max-w-[17.5rem] mb-[3rem] cursor-pointer'
                  onClick={handleLogoClick}
                />
                <div className='text-center mb-[1rem]'>
                  <h1 className='text-[1.5rem] font-bold text-gray-800 mb-[0.5rem]'>
                    "개발한 만큼, 로글로 남기세요."
                  </h1>
                  <p className='text-[1rem] text-gray-600'>
                    기록 습관을 만드는 가장 가벼운 방법,
                    <br />
                    개발자의 일일 회고 메이트.
                  </p>
                </div>
              </>
            )}
            {children}
          </div>
        </div>

        {/* 데스크톱 레이아웃 (오른쪽 영역) */}
        <div className='hidden lg:flex flex-1'>
          <div className='w-full h-full flex items-center justify-center relative'>
            <div className='translate-y-[7rem]'>
              <LandingMan />
              {/* <div className='slide-container'>
                
                {/* <div className='slide-item'>
                  <img
                    src={'/images/phone.png'}
                    alt='Phone Preview'
                    className='w-full h-full object-contain'
                  />
                </div>
                {/* <div className='slide-item'>
                  <img
                    src='/images/samsung.svg'
                    alt='Notebook Preview'
                    className='w-[100%] h-[100%] object-contain transform scale-100'
                  />
                </div>
              </div> */}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingTemplate;
