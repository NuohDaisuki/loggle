import React from 'react';

type FolderSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'register';
type FolderColor =
  | 'primary'
  | 'muted'
  | 'secondary'
  | 'tertiary'
  | 'amber'
  | 'blue'; // 👈 blue 추가

interface FolderProps {
  size?: FolderSize;
  color?: FolderColor;
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}

const sizeStyles: Record<FolderSize, string> = {
  xs: `w-[5rem] h-[3.5rem]`,
  sm: `w-[6rem] h-[4rem]`,
  md: `w-[7rem] h-[4.5rem]`,
  lg: `w-[8rem] h-[5rem]`,
  xl: `w-[9rem] h-[5.5rem]`,
  register: `w-[8rem] h-[4.5rem]`,
};

const colorStyles: Record<
  FolderColor,
  { 
    bg: string; 
    border: string; 
    text: string; 
    icon: string;
  }
> = {
  primary: {
    bg: 'bg-white',
    border: 'border-gray-200',
    text: 'text-gray-700',
    icon: 'text-blue-500',
  },
  muted: {
    bg: 'bg-white',
    border: 'border-gray-200',
    text: 'text-gray-600',
    icon: 'text-gray-500',
  },
  secondary: {
    bg: 'bg-white',
    border: 'border-gray-200',
    text: 'text-gray-700',
    icon: 'text-amber-500',
  },
  tertiary: {
    bg: 'bg-white',
    border: 'border-gray-200',
    text: 'text-gray-700',
    icon: 'text-emerald-500',
  },
  amber: {
    bg: 'bg-white',
    border: 'border-gray-200',
    text: 'text-gray-700',
    icon: 'text-amber-500',
  },
  // 👇 회고 폴더용 파란색 추가
  blue: {
    active:
      'bg-gradient-to-br from-blue-50 to-blue-100 text-blue-700 border-blue-200',
    hover:
      'hover:from-blue-100 hover:to-blue-200 hover:text-blue-800 hover:border-blue-300',
    pressed:
      'active:from-blue-200 active:to-blue-300 active:text-blue-900 active:border-blue-400',
  },
};

export const Folder = React.forwardRef<HTMLDivElement, FolderProps>(
  (
    {
      size = 'md',
      color = 'primary',
      children,
      onClick,
      disabled = false,
      className,
    },
    ref
  ) => {
    const currentColor = colorStyles[color];
    
    return (
      <div
        ref={ref}
        onClick={disabled ? undefined : onClick}
        className={`
          group relative
          ${sizeStyles[size]}
          ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}
          ${className || ''}
        `}
      >
        {/* 미니멀 카드 디자인 */}
        <div className={`
          w-full h-full
          ${disabled ? 'bg-gray-50 border-gray-200' : `${currentColor.bg} ${currentColor.border}`}
          border rounded-lg
          shadow-sm
          transition-all duration-200 ease-out
          ${disabled ? '' : 'hover:shadow-md hover:border-gray-300'}
          ${disabled ? 'opacity-50' : ''}
        `}>
          {/* 상단 아이콘 영역 */}
          <div className="h-3/5 flex items-center justify-center border-b border-gray-100">
            <div className={`
              w-6 h-6
              ${disabled ? 'text-gray-400' : currentColor.icon}
              transition-colors duration-200
            `}>
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-5l-2-2H5a2 2 0 00-2 2z" />
              </svg>
            </div>
          </div>
          
          {/* 하단 텍스트 영역 */}
          <div className="h-2/5 px-3 py-2 flex items-center justify-center">
            <div className={`
              w-full text-center
              ${disabled ? 'text-gray-400' : currentColor.text}
              text-xs font-medium
              leading-tight
              transition-colors duration-200
            `}>
              {children}
            </div>
          </div>
        </div>
      </div>
    );
  }
);

export type { FolderProps, FolderSize, FolderColor };
