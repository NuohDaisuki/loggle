import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { retroProjectService } from '@/services/retroProjectService';
import type { ProjectPermissions } from '@/types/retroProject';

interface UseRetroPermissionProps {
  retroProjectId: number;
  requiredPermissions?: {
    canRead?: boolean;
    canManageProject?: boolean;
    canManageFolders?: boolean;
    canManageRetros?: boolean;
  };
  redirectTo?: string;
  showToast?: (type: 'error' | 'warning', message: string) => void;
}

export const useRetroPermission = ({
  retroProjectId,
  requiredPermissions = { canRead: true },
  redirectTo = '/retro-projects',
  showToast,
}: UseRetroPermissionProps) => {
  const navigate = useNavigate();
  const [permissions, setPermissions] = useState<ProjectPermissions | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasPermission, setHasPermission] = useState(false);

  useEffect(() => {
    const checkPermission = async () => {
      if (!retroProjectId) {
        setIsLoading(false);
        return;
      }

      try {
        const projectPermissions = await retroProjectService.permissions(retroProjectId);
        setPermissions(projectPermissions);

        // 권한 체크
        const hasRequiredPermissions = Object.entries(requiredPermissions).every(
          ([permission, required]) => {
            if (!required) return true;
            return projectPermissions[permission as keyof ProjectPermissions] === true;
          }
        );

        setHasPermission(hasRequiredPermissions);

        if (!hasRequiredPermissions) {
          console.warn('권한이 없습니다:', { requiredPermissions, actualPermissions: projectPermissions });
          showToast?.('error', '해당 페이지에 접근할 권한이 없습니다');
          navigate(redirectTo, { replace: true });
        }
      } catch (error) {
        console.error('권한 조회 실패:', error);
        setHasPermission(false);
        showToast?.('error', '권한 정보를 불러올 수 없습니다');
        navigate(redirectTo, { replace: true });
      } finally {
        setIsLoading(false);
      }
    };

    checkPermission();
  }, [retroProjectId, requiredPermissions, redirectTo, navigate, showToast]);

  return {
    permissions,
    isLoading,
    hasPermission,
    isOwner: permissions?.isOwner || false,
    canRead: permissions?.canRead || false,
    canManageProject: permissions?.canManageProject || false,
    canManageFolders: permissions?.canManageFolders || false,
    canManageRetros: permissions?.canManageRetros || false,
  };
};
