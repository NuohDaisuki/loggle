// CatPawBadge.tsx
import catStamp from '@/assets/catStamp.png';

interface CatPawBadgeProps {
  size?: 'xs' | 'sm' | 'md' | 'full';
  className?: string;
}

export const CatPawBadge = ({
  size = 'sm',
  className = '',
}: CatPawBadgeProps) => {
  const sizeClass = {
    xs: 'w-3 h-3',
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    full: 'w-full h-full',
  };

  return (
    <div
      className={`flex items-center justify-center ${sizeClass[size]} ${className}`}
    >
      <img
        src={catStamp}
        alt='cat paw'
        className='w-full h-full object-contain pointer-events-none'
      />
    </div>
  );
};
