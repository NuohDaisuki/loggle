import React from 'react';
// import { useLocation } from "react-router-dom";
import Profile from '../atoms/Profile';
import { Link, useNavigate } from 'react-router-dom';
import { iconComponents, Icon } from '@/components/atoms/Icon';

interface NavigationItem {
  name: string;
  href: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

// 네비게이션
const headNavigation: NavigationItem[] = [
  { name: '개발일지', href: '/', icon: iconComponents['file'] },
  { name: '회고', href: '/retro-projects', icon: iconComponents['bulb'] },
  { name: '사용가이드', href: '/guide', icon: iconComponents['help'] },
  { name: '토큰 생성 가이드', href: '/token-guide', icon: iconComponents['key'] },
  { name: '설정', href: '/setting', icon: iconComponents['setting'] },
];
const NavigationItem = React.memo(({ item }: { item: NavigationItem }) => {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement, MouseEvent>) => {
    if (item.name === '튜토리얼') {
      e.preventDefault();
      window.open(import.meta.env.VITE_TUTORIAL_URL, '_blank');
    }
  };

  const isActive =
    item.href === location.pathname ||
    (location.pathname.startsWith('/community/') &&
      item.href.startsWith('/community'));

  return (
    <li className='flex justify-center px-[1.3rem]'>
      <Link
        to={item.name === '튜토리얼' ? '#' : item.href}
        className={`
						flex items-center gap-x-3 px-4 py-2.5 w-full rounded-lg
						text-[0.85rem] lg:text-[0.9rem] group
						font-['Pretendard Variable']
						${
              isActive
                ? 'text-primary-dark bg-primary-10'
                : 'text-gray-700 hover:text-primary hover:bg-primary-10'
            }
					`}
        onClick={handleClick}
      >
        {React.createElement(item.icon, {
          className: `w-4 h-4 min-w-4 ${
            isActive
              ? 'text-primary-dark'
              : 'text-gray-500 group-hover:text-primary'
          }`,
        })}
        <span className='font-semibold'>{item.name}</span>
      </Link>
    </li>
  );
});

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const navigate = useNavigate();
  const navigation = headNavigation;

  const handleLogoClick = () => {
    navigate('/');
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className='fixed inset-0 bg-black/50 z-30 lg:hidden'
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
					fixed inset-y-0 left-0 z-40 
					flex flex-col bg-white w-[210px] 
					border-r border-gray-200 
					rounded-tr-[18.47px] rounded-br-[18.47px] 
					shadow-[0_4.62px_18.47px_rgba(0,0,0,0.05)]
					transform transition-transform duration-300 ease-in-out
					${isOpen ? 'translate-x-0' : '-translate-x-full'}
					lg:hidden
				`}
      >
        {/* Logo와 닫기 버튼 */}
        <div className='flex items-center justify-between px-[1.875rem] pt-7'>
          <div
            className='w-[75px] ml-1 cursor-pointer'
            onClick={handleLogoClick}
          >
            <img alt='로글' src='/textlogo.svg' className='w-full' />
          </div>
          <button
            onClick={onClose}
            className='text-gray-500 hover:text-gray-700'
          >
            <Icon name='close' className='w-4 h-4' />
          </button>
        </div>

        {/* Navigation */}
        <nav className='flex-1 py-4 mt-4'>
          <div className='flex flex-col space-y-[0.325rem] mb-5'>
            {navigation.map((item, index) => (
              <NavigationItem key={index} item={item} />
            ))}
          </div>
        </nav>
        <Profile />
      </div>
    </>
  );
};

export default React.memo(Sidebar);
