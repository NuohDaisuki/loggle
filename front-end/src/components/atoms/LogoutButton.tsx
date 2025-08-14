import React from 'react';
import { Button } from './Button';
import useUserStore from '@/store/useUserStore';
import { userService } from '@/services/userService';
import { toast } from 'react-toastify';

interface LogoutButtonProps {
  size?: React.ComponentProps<typeof Button>['size'];
  width?: React.ComponentProps<typeof Button>['width'];
  color?: React.ComponentProps<typeof Button>['color'];
  variant?: React.ComponentProps<typeof Button>['variant'];
  className?: string;
  children?: React.ReactNode; // 기본 라벨 대체
}

export const LogoutButton: React.FC<LogoutButtonProps> = ({
  size = 'sm',
  width = 'fit',
  color = 'primary',
  variant = 'default',
  className,
  children,
}) => {
  const { userInfo, clearUserInfo } = useUserStore();

  const handleLogout = async () => {
    try {
      if (!userInfo) {
        toast.error('로그인 상태가 아닙니다.');
        return;
      }

      await userService.logout(
        () => {
          clearUserInfo();
          toast.success('로그아웃되었습니다.');
          window.location.replace('/landing');
        },
        () => {
          // 실패 시에도 사용자에게 안내
          toast.error('로그아웃에 실패했습니다. 잠시 후 다시 시도해주세요.');
        }
      );
    } catch (_) {
      toast.error('로그아웃 중 오류가 발생했습니다.');
    }
  };

  return (
    <Button
      size={size}
      width={width}
      color={color}
      variant={variant}
      onClick={handleLogout}
      className={className}
    >
      {children ?? '로그아웃'}
    </Button>
  );
};

export default LogoutButton;


