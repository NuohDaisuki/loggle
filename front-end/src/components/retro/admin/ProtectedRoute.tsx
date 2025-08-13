import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'user';
  user?: {
    id: string;
    role: string;
    isAuthenticated: boolean;
  } | null;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRole = 'user',
  user,
}) => {
  const location = useLocation();

  // 사용자가 인증되지 않은 경우
  if (!user || !user.isAuthenticated) {
    return <Navigate to='/landing' state={{ from: location }} replace />;
  }

  // 관리자 권한이 필요한데 일반 사용자인 경우
  if (requiredRole === 'admin' && user.role !== 'admin') {
    return <Navigate to='/unauthorized' replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
