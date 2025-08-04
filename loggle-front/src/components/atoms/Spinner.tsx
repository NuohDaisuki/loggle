// src/components/atoms/Spinner/index.tsx
import React from 'react';

interface SpinnerProps {
  size?: 'small' | 'medium' | 'large';
  color?: string;
  className?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({ 
  size = 'medium', 
  color = 'border-blue-500',
  className = ''
}) => {
  const sizeClasses = {
    small: 'w-4 h-4 border-2',
    medium: 'w-6 h-6 border-2',
    large: 'w-12 h-12 border-4'
  };

  return (
    <div 
      className={`
        ${sizeClasses[size]} 
        border-gray-200 
        border-t-transparent 
        ${color} 
        rounded-full 
        animate-spin 
        ${className}
      `}
    />
  );
};
