import React from 'react';
import Lottie from 'lottie-react';
import landingManAnimation from '../../assets/animations/landingMan.json';

const LandingMan = () => {
  return (
    <div className="w-[36rem] h-[36rem]">
      <Lottie 
        animationData={landingManAnimation} 
        loop={true} 
        autoplay={true} 
      />
    </div>
  );
};

export default LandingMan;
