import React from 'react';
import Lottie from 'lottie-react';
import badCatAnimation from '../../assets/animations/BadCat.json';

const BadCat = () => {
  return (
    <div className="w-64 h-64">
      <Lottie 
        animationData={badCatAnimation} 
        loop={true} 
        autoplay={true} 
      />
    </div>
  );
};

export default BadCat;
