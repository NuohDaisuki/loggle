import React from 'react';

type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'register';
type ButtonWidth = 'short' | 'long' | 'fit' | 'full';
type ButtonColor =
  | 'primary'
  | 'muted'
  | 'secondary'
  | 'tertiary'
  | 'pagination'
  | 'toggle'
  | 'icon';
type ButtonCursor = 'pointer' | 'wait' | 'not-allowed' | 'default';
type ButtonVariant =
  | 'default'
  | 'outline'
  | 'ghost'
  | 'pagination'
  | 'toggle'
  | 'icon';

interface ButtonProps {
  size?: ButtonSize;
  width?: ButtonWidth;
  color?: ButtonColor;
  variant?: ButtonVariant;
  cursor?: ButtonCursor;
  children: React.ReactNode;
  onClick?: () => void;
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  active?: boolean; // 토글 버튼용
  icon?: React.ReactNode; // 아이콘 전용 버튼용
}

const sizeStyles: Record<ButtonSize, string> = {
  xs: `h-[1.5rem] sm:h-[2rem] rounded-[0.25rem] px-[0.5rem] py-[0.125rem] text-[0.75rem] sm:text-sm`,
  sm: `h-[1.75rem] sm:h-[1.9rem] rounded-[0.375rem] px-[0.625rem] py-[0.25rem] text-sm sm:text-base`,
  md: `h-[2rem] sm:h-[3rem] rounded-[0.5rem] px-[0.75rem] py-[0.375rem] text-base sm:text-lg`,
  lg: `h-[2.5rem] sm:h-[3.5rem] rounded-[0.625rem] px-[0.875rem] py-[0.5rem] text-lg sm:text-xl`,
  xl: `h-[3rem] sm:h-[4rem] rounded-[0.75rem] px-[1rem] py-[0.625rem] text-xl sm:text-2xl`,
  register: `h-[2.25rem] rounded-lg px-[2rem] min-w-[8rem] text-md`,
};

const widthStyles: Record<ButtonWidth, Record<ButtonSize, string>> = {
  // Short 버튼: sm 사이즈 기준으로 xs는 조금 작게, md는 조금 크게
  short: {
    xs: 'w-[4.5rem]',
    sm: 'w-full sm:w-[7rem]', // 모바일에서는 full, 데스크톱에서는 7rem
    md: 'w-[4.6875rem] sm:w-[7.5rem]',
    lg: 'w-[5rem] sm:w-[8rem]',
    xl: 'w-full',
    register: 'w-[7rem]',
  },
  // Long 버튼: sm 사이즈 기준으로 xs는 조금 작게, md는 조금 크게
  long: {
    xs: 'w-[12rem]',
    sm: 'w-full sm:w-[20.625rem]', // 모바일에서는 full, 데스크톱에서는 20.625rem
    md: 'w-[11.75rem] sm:w-[21.875rem]',
    lg: 'w-[12.5rem] sm:w-[23.125rem]',
    xl: 'w-full',
    register: 'w-[7rem]',
  },

  fit: {
    xs: 'w-fit',
    sm: 'w-full sm:w-fit', // 모바일에서는 full, 데스크톱에서는 fit
    md: 'w-fit',
    lg: 'w-fit',
    xl: 'w-full',
    register: 'w-fit',
  },

  full: {
    xs: 'w-full',
    sm: 'w-full',
    md: 'w-full',
    lg: 'w-full',
    xl: 'w-full',
    register: 'w-full',
  },
};

const colorStyles: Record<
  ButtonColor,
  { active: string; hover: string; pressed: string }
> = {
  primary: {
    active: 'bg-yellow-400 text-white', // 기본 상태: 선명한 노랑 + 진한 글씨
    hover: 'hover:bg-yellow-500 hover:text-white', // hover 시 조금 더 진한 노랑
    pressed: 'active:bg-yellow-600 active:text-white', // 클릭 시 진한 노랑
  },
  muted: {
    active: 'bg-base-muted-30 text-base-muted',
    hover: 'hover:bg-base-muted hover:text-white',
    pressed: 'active:bg-base-foreground active:text-white',
  },
  secondary: {
    active: 'bg-secondary-bg text-secondary',
    hover: 'hover:bg-secondary hover:text-white',
    pressed: 'active:bg-secondary-dark active:text-white',
  },
  tertiary: {
    active: 'bg-tertiary-bg text-tertiary',
    hover: 'hover:bg-tertiary hover:text-white',
    pressed: 'active:bg-tertiary-dark active:text-white',
  },
  pagination: {
    active: 'bg-gray-100 text-gray-600',
    hover: 'hover:bg-gray-200 hover:text-gray-700',
    pressed: 'active:bg-gray-300 active:text-gray-800',
  },
  toggle: {
    active: 'bg-gray-100 text-gray-600',
    hover: 'hover:bg-gray-200 hover:text-gray-700',
    pressed: 'active:bg-gray-300 active:text-gray-800',
  },
  icon: {
    active: 'bg-transparent text-gray-600',
    hover: 'hover:bg-gray-100 hover:text-gray-700',
    pressed: 'active:bg-gray-200 active:text-gray-800',
  },
};

const variantStyles: Record<ButtonVariant, string> = {
  default: '',
  outline: 'border border-gray-300 bg-transparent hover:bg-gray-50',
  ghost: 'bg-transparent hover:bg-gray-100',
  pagination:
    'min-w-[2rem] h-8 text-sm font-medium rounded-lg transition-all duration-200 px-2',
  toggle: 'px-3 py-1 rounded-full transition-colors duration-200',
  icon: 'p-2 rounded-lg transition-colors duration-200',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      size = 'md',
      width = 'fit',
      color = 'primary',
      variant = 'default',
      cursor = 'pointer',
      children,
      onClick,
      fullWidth,
      disabled,
      className,
      type = 'button',
      active = false,
      icon,
    },
    ref
  ) => {
    // 특수한 variant에 대한 스타일 처리
    if (variant === 'pagination') {
      return (
        <button
          ref={ref}
          type={type}
          onClick={onClick}
          disabled={disabled}
          className={`
            ${variantStyles.pagination}
            ${active ? 'bg-primary text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'}
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            ${className || ''}
          `}
        >
          {children}
        </button>
      );
    }

    if (variant === 'toggle') {
      return (
        <button
          ref={ref}
          type={type}
          onClick={onClick}
          disabled={disabled}
          className={`
            ${variantStyles.toggle}
            ${active ? 'bg-primary text-white shadow' : 'text-gray-600 hover:bg-gray-200'}
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            ${className || ''}
          `}
        >
          {children}
        </button>
      );
    }

    if (variant === 'icon') {
      return (
        <button
          ref={ref}
          type={type}
          onClick={onClick}
          disabled={disabled}
          className={`
            ${variantStyles.icon}
            ${colorStyles.icon.active} ${colorStyles.icon.hover} ${colorStyles.icon.pressed}
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            ${className || ''}
          `}
        >
          {icon || children}
        </button>
      );
    }

    // 기본 버튼 스타일
    return (
      <button
        ref={ref}
        type={type}
        onClick={onClick}
        disabled={disabled}
        className={`
        ${sizeStyles[size]} 
        ${fullWidth ? 'w-full' : widthStyles[width][size]}
        ${variantStyles[variant]}
        ${
          disabled
            ? 'bg-base-muted text-white cursor-not-allowed'
            : `${colorStyles[color].active} ${colorStyles[color].hover} ${colorStyles[color].pressed} cursor-${cursor}`
        }
        font-normal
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
      </button>
    );
  }
);

export type {
  ButtonProps,
  ButtonSize,
  ButtonWidth,
  ButtonColor,
  ButtonVariant,
};
