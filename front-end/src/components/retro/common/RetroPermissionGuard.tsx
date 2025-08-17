import React from 'react';
// import { LoadingScreen } from '@/components/organisms/LoadingScreen';
import { useRetroPermission } from '@/hooks/useRetroPermission';

interface RetroPermissionGuardProps {
  retroProjectId: number;
  requiredPermissions?: {
    canRead?: boolean;
    canManageProject?: boolean;
    canManageFolders?: boolean;
    canManageRetros?: boolean;
  };
  redirectTo?: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const RetroPermissionGuard: React.FC<RetroPermissionGuardProps> = ({
  retroProjectId,
  requiredPermissions = { canRead: true },
  redirectTo = '/retro-projects',
  children,
  fallback,
}) => {
  const { hasPermission } = useRetroPermission({
    retroProjectId,
    requiredPermissions,
    redirectTo,
  });

  // if (isLoading) {
  //   return <LoadingScreen type='initial' />;
  // }

  if (!hasPermission) {
    return fallback ? <>{fallback}</> : null;
  }

  return <>{children}</>;
};
