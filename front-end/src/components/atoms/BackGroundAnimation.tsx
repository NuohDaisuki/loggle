import React from 'react';
import Lottie from 'lottie-react';
import backgroundAnimation from '../../assets/animations/BackGround.json';

interface BackGroundAnimationProps {
  className?: string;
}

const BackGroundAnimation: React.FC<BackGroundAnimationProps> = ({
  className = '',
}) => {
  return (
    <div className={`absolute inset-0 z-0 ${className}`}>
      <Lottie
        animationData={backgroundAnimation}
        loop={true}
        autoplay={true}
        style={{
          width: '120%',
          height: '120%',
          marginLeft: '-10%',
          marginTop: '-10%',
        }}
      />
    </div>
  );
};

export default BackGroundAnimation;
