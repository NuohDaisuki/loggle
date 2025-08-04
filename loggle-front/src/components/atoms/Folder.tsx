import React from 'react';

type FolderSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'register';
type FolderColor =
  | 'primary'
  // | 'evening'
  // | 'night'
  // | 'day'
  // | 'off'
  | 'muted'
  | 'secondary'
  | 'tertiary'
  | 'amber';

interface FolderProps {
  size?: FolderSize;
  color?: FolderColor;
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}

const sizeStyles: Record<FolderSize, string> = {
  xs: `w-[5rem] h-[3.5rem] rounded-xl px-2 py-1 text-xs sm:text-sm shadow-sm border border-gray-100`,
  sm: `w-[6rem] h-[4rem] rounded-xl px-2.5 py-1.5 text-sm sm:text-base shadow-sm border border-gray-100`,
  md: `w-[7rem] h-[4.5rem] rounded-xl px-3 py-2 text-base sm:text-lg shadow-sm border border-gray-100`,
  lg: `w-[8rem] h-[5rem] rounded-xl px-3.5 py-2.5 text-lg sm:text-xl shadow-sm border border-gray-100`,
  xl: `w-[9rem] h-[5.5rem] rounded-xl px-4 py-3 text-xl sm:text-2xl shadow-sm border border-gray-100`,
  register: `w-[8rem] h-[4.5rem] rounded-xl px-[1rem] py-[0.75rem] text-[0.875rem] font-medium shadow-sm border border-gray-100`,
};

const colorStyles: Record<
  FolderColor,
  { active: string; hover: string; pressed: string }
> = {
  primary: {
    active: 'bg-primary-bg text-primary',
    hover: 'hover:bg-primary hover:text-white',
    pressed: 'active:bg-primary-dark active:text-white',
  },
  // evening: {
  //   active: 'bg-duty-evening-bg text-duty-evening',
  //   hover: 'hover:bg-duty-evening hover:text-white',
  //   pressed: 'active:bg-duty-evening-dark active:text-white',
  // },
  // night: {
  //   active: 'bg-duty-night-bg text-duty-night',
  //   hover: 'hover:bg-duty-night hover:text-white',
  //   pressed: 'active:bg-duty-night-dark active:text-white',
  // },
  // day: {
  //   active: 'bg-duty-day-bg text-duty-day',
  //   hover: 'hover:bg-duty-day hover:text-white',
  //   pressed: 'active:bg-duty-day-dark active:text-white',
  // },
  // off: {
  //   active: 'bg-duty-off-bg text-duty-off',
  //   hover: 'hover:bg-duty-off hover:text-white',
  //   pressed: 'active:bg-duty-off-dark active:text-white',
  // },
  muted: {
    active: 'bg-base-muted-30 text-base-muted',
    hover: 'hover:bg-base-muted hover:text-white',
    pressed: 'active:bg-base-foreground active:text-white',
  },
  secondary: {
    active: 'bg-stone-300 text-stone-700',
    hover: 'hover:bg-stone-700 hover:text-white',
    pressed: 'active:bg-stone-900 active:text-white',
  },
  tertiary: {
    active: 'bg-tertiary-bg text-tertiary',
    hover: 'hover:bg-tertiary hover:text-white',
    pressed: 'active:bg-tertiary-dark active:text-white',
  },
  amber: {
    active:
      'bg-gradient-to-br from-amber-50 to-amber-100 text-amber-700 border-amber-200',
    hover:
      'hover:from-amber-100 hover:to-amber-200 hover:text-amber-800 hover:border-amber-300',
    pressed:
      'active:from-amber-200 active:to-amber-300 active:text-amber-900 active:border-amber-400',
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
    return (
      <div
        ref={ref}
        onClick={disabled ? undefined : onClick}
        className={`
        ${sizeStyles[size]} 
        ${
          disabled
            ? 'bg-base-muted text-white cursor-not-allowed'
            : `${colorStyles[color].active} ${colorStyles[color].hover} ${colorStyles[color].pressed}`
        }
        font-semibold 
        shadow-xs 
        focus-visible:outline-2 
        focus-visible:outline-offset-2 
        focus-visible:outline-indigo-600
        flex items-center justify-center
        transition-colors
        ${className || ''}
      `}
      >
        {children}
      </div>
    );
  }
);

export type { FolderProps, FolderSize, FolderColor };
