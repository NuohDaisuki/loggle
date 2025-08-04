// src/components/atoms/Spinner/index.tsx
import React from 'react';

interface SpinnerProps {
  size?: 'small' | 'medium' | 'large';
  color?: 'primary' | 'secondary' | 'tertiary' | 'muted';
  className?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({
  size = 'medium',
  color = 'primary',
  className = '',
}) => {
  const sizeClasses = {
    small: 'w-4 h-4 border-2',
    medium: 'w-6 h-6 border-2',
    large: 'w-12 h-12 border-4',
  };

  const colorClasses = {
    primary: 'border-base-muted-30 border-t-primary',
    secondary: 'border-base-muted-30 border-t-base-foreground',
    tertiary: 'border-base-muted-30 border-t-base-muted',
    muted: 'border-base-muted-30 border-t-base-muted',
  };

  return (
    <div
      className={`
        ${sizeClasses[size]} 
        ${colorClasses[color]}
        rounded-full 
        animate-spin 
        ${className}
      `}
    />
  );
};
