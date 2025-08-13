import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { retroProjectService } from '@/services/retroProjectService';
import type { ProjectPermissions } from '@/types/retroProject';

interface UseRetroPermissionProps {
  retroProjectId: number;
  requiredPermissions?: Partial<ProjectPermissions>;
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

  // requiredPermissions를 JSON.stringify로 안정화
  const stableRequiredPermissions = useMemo(() => 
    JSON.stringify(requiredPermissions), [requiredPermissions]
  );

  // showToast를 useCallback으로 안정화
  const stableShowToast = useCallback((type: 'error' | 'warning', message: string) => {
    showToast?.(type, message);
  }, [showToast]);
  
  
  const checkPermission = useCallback(async () => {
    if (!retroProjectId) {
      setIsLoading(false);
      return;
    }

    try {
      const projectPermissions = await retroProjectService.permissions(retroProjectId);
      setPermissions(projectPermissions);

      // 권한 체크
      const parsedRequiredPermissions = JSON.parse(stableRequiredPermissions);
      const hasRequiredPermissions = Object.entries(parsedRequiredPermissions).every(
        ([permission, required]) => {
          if (!required) return true;
          return projectPermissions[permission as keyof ProjectPermissions] === true;
        }
      );

      setHasPermission(hasRequiredPermissions);

      if (!hasRequiredPermissions) {
        console.warn('권한이 없습니다:', { 
          requiredPermissions: parsedRequiredPermissions, 
          actualPermissions: projectPermissions 
        });
        stableShowToast('error', '해당 페이지에 접근할 권한이 없습니다');
        navigate(redirectTo, { replace: true });
      }
    } catch (error) {
      console.error('권한 조회 실패:', error);
      setHasPermission(false);
      stableShowToast('error', '권한 정보를 불러올 수 없습니다');
      navigate(redirectTo, { replace: true });
    } finally {
      setIsLoading(false);
    }
  }, [retroProjectId, stableRequiredPermissions, redirectTo, navigate, stableShowToast]);

  useEffect(() => {
    checkPermission();
  }, [checkPermission]);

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
