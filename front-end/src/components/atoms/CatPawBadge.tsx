// CatPawBadge.tsx
import { FaPaw } from 'react-icons/fa';

interface CatPawBadgeProps {
  size?: 'xs' | 'sm' | 'md';
}

export const CatPawBadge = ({ size = 'sm' }: CatPawBadgeProps) => {
  const sizeClass = {
    xs: 'w-3 h-3',
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
  };

  return (
    <div
      className={`text-pink-300 ${sizeClass[size]} flex items-center justify-center`}
    >
      <FaPaw className='w-full h-full' />
    </div>
  );
};
