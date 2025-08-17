import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/atoms/Button';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '@/components/SEO';
import { IoMdMenu } from 'react-icons/io';
import { IoArrowBack, IoPerson, IoTrash, IoShield, IoLink } from 'react-icons/io5';
import { NetworkStatus } from '@/components/retro/common/NetworkStatus';
import ConfirmModal from '@/components/organisms/ConfirmModal';
import type { ConfirmModalState } from '@/types/retro';
import { toast } from 'react-toastify';
import { retroProjectService } from '@/services/retroProjectService';
import { useRetroPermission } from '@/hooks/useRetroPermission';

interface TeamMember {
  user_id: number;
  nickname: string;
  isAdmin: boolean;
}

// interface InviteResponse {
//   inviteUrl: string;
// }

const RetroTeamMembers: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // 상태 관리
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [projectInfo, setProjectInfo] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGeneratingInvite, setIsGeneratingInvite] = useState(false);
  const [inviteUrl, setInviteUrl] = useState<string>('');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [confirmModal, setConfirmModal] = useState<ConfirmModalState>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  // 권한 체크 훅 사용 (관리자 권한 필요)
  const { permissions: projectPermissions } = useRetroPermission({
    retroProjectId: parseInt(projectId || '0'),
    requiredPermissions: { canManageProject: true },
    redirectTo: '/retro-projects',
  });

  // 데이터 로드
  useEffect(() => {
    if (!projectId) {
      toast.error('프로젝트 ID가 없습니다');
      navigate('/retro-projects');
      return;
    }

    loadAllData();
  }, [projectId]);

  const loadAllData = async () => {
    try {
      setIsLoading(true);
      await fetchProjectInfo();
      await fetchMembers();
    } catch (error) {
      console.error('데이터 로드 실패:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 프로젝트 정보 가져오기
  const fetchProjectInfo = async () => {
    try {
      const projectData = await retroProjectService.detail(Number(projectId));
      setProjectInfo(projectData);
    } catch (error) {
      console.error('프로젝트 정보 조회 실패:', error);
      toast.error('프로젝트 정보를 불러올 수 없습니다');
    }
  };

  // 팀원 목록 가져오기
  const fetchMembers = async () => {
    try {
      const response = await retroProjectService.getMembers(Number(projectId));
      setMembers(response.data || []);
    } catch (error) {
      console.error('팀원 목록 조회 실패:', error);
      toast.error('팀원 목록을 불러올 수 없습니다');
    }
  };

  // 초대 링크 생성
  const handleGenerateInvite = async () => {
    if (!projectId) return;

    setIsGeneratingInvite(true);
    try {
      const response = await retroProjectService.generateInvite(Number(projectId));
      setInviteUrl(response.data.inviteUrl);
      setShowInviteModal(true);
      toast.success('초대 링크가 생성되었습니다');
    } catch (error) {
      console.error('초대 링크 생성 실패:', error);
      toast.error('초대 링크 생성에 실패했습니다');
    } finally {
      setIsGeneratingInvite(false);
    }
  };

  // 팀원 삭제
  const handleDeleteMember = async (memberId: number) => {
    try {
      await retroProjectService.deleteMember(memberId, Number(projectId));
      toast.success('팀원이 삭제되었습니다');
      fetchMembers(); // 목록 새로고침
    } catch (error) {
      console.error('팀원 삭제 실패:', error);
      toast.error('팀원 삭제에 실패했습니다');
    }
  };

  // 관리자 변경
  const handleChangeAdmin = async (memberId: number) => {
    try {
      await retroProjectService.changeAdmin(memberId, Number(projectId));
      toast.success('관리자가 변경되었습니다');
      fetchMembers(); // 목록 새로고침
    } catch (error) {
      console.error('관리자 변경 실패:', error);
      toast.error('관리자 변경에 실패했습니다');
    }
  };

  // 뒤로가기
  const handleGoBack = () => {
    navigate(`/retro-projects/${projectId}/folders`);
  };

  // 초대 링크 복사
  const handleCopyInviteLink = () => {
    navigator.clipboard.writeText(inviteUrl);
    toast.success('초대 링크가 클립보드에 복사되었습니다');
  };

  if (isLoading) {
    return null;
  }

  return (
    <>
      <NetworkStatus />
      <SEO title='팀원 관리' description='팀원을 관리하세요.' />

      <div className='w-full min-h-screen flex flex-row bg-base-muted-30'>
        {/* 데스크톱 Sidebar */}
        <div className='hidden lg:block w-[14.875rem] shrink-0'>
          <Sidebar />
        </div>
        
        {/* 모바일 Sidebar */}
        <MSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* 메인 콘텐츠 */}
        <div className='flex-1 min-w-0 flex flex-col'>
          {/* 모바일 메뉴 버튼과 헤더 - sticky 영역 */}
          <div className='sticky top-0 z-10 bg-base-muted-30 px-4 lg:px-8 pt-6'>
            <button
              onClick={() => setIsSidebarOpen(true)}
              className='lg:hidden mb-2 p-2 hover:bg-base-muted-30 rounded-lg'
            >
              <IoMdMenu className='w-6 h-6 text-base-muted' />
            </button>
            {/* 헤더 */}
            <div className='bg-base-white rounded-xl p-6 mb-6 shadow-sm'>
              <div className='flex items-center justify-between'>
                <div className='flex items-center gap-4'>
                  <button
                    onClick={handleGoBack}
                    className='p-2 rounded-lg'
                  >
                    <IoArrowBack className='w-5 h-5 text-base-muted' />
                  </button>
                  <div>
                    <h1 className='text-2xl font-bold'>팀원 관리</h1>
                    <p className='text-base-muted mt-1'>
                      {projectInfo?.title}
                    </p>
                  </div>
                </div>

                {/* 초대 링크 생성 버튼 */}
                {projectPermissions?.canManageProject && (
                  <Button
                    size='md'
                    color='primary'
                    onClick={handleGenerateInvite}
                    disabled={isGeneratingInvite}
                    className='flex items-center gap-2'
                  >
                    <IoLink className='w-4 h-4' />
                    {isGeneratingInvite ? '생성 중...' : '초대 링크 생성'}
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* 스크롤 가능한 콘텐츠 영역 */}
          <div className='flex-1 overflow-y-auto px-4 lg:px-8 pb-6'>
            {/* 팀원 목록 */}
            <div className='bg-base-white rounded-xl p-6 shadow-sm'>
              <h2 className='text-xl font-semibold text-base-foreground mb-6'>
                팀원 목록 ({members.length}명)
              </h2>

              {members.length === 0 ? (
                <div className='text-center py-8'>
                  <IoPerson className='w-12 h-12 text-gray-400 mx-auto mb-4' />
                  <p className='text-gray-500'>아직 팀원이 없습니다.</p>
                  <p className='text-sm text-gray-400 mt-1'>
                    초대 링크를 생성하여 팀원을 초대해보세요.
                  </p>
                </div>
              ) : (
                <div className='space-y-4'>
                  {members.map((member) => (
                    <div
                      key={member.user_id}
                      className='flex items-center justify-between p-4 border border-gray-200 rounded-lg'
                    >
                      <div className='flex items-center gap-3'>
                        <div className='w-10 h-10 bg-primary-20 rounded-full flex items-center justify-center'>
                          <IoPerson className='w-5 h-5 text-primary' />
                        </div>
                        <div>
                          <p className='font-medium text-base-foreground'>
                            {member.nickname}
                          </p>
                          {member.isAdmin && (
                            <div className='flex items-center gap-1 mt-1'>
                              <IoShield className='w-3 h-3 text-amber-500' />
                              <span className='text-xs text-amber-600 font-medium'>
                                관리자
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* 관리자 액션 버튼 */}
                      {projectPermissions?.canManageProject && !member.isAdmin && (
                        <div className='flex items-center gap-2'>
                          <Button
                            size='sm'
                            variant='outline'
                            onClick={() => {
                              setConfirmModal({
                                isOpen: true,
                                title: '관리자 변경',
                                message: `${member.nickname}님을 관리자로 변경하시겠습니까?`,
                                onConfirm: () => {
                                  setConfirmModal((prev) => ({ ...prev, isOpen: false }));
                                  handleChangeAdmin(member.user_id);
                                },
                              });
                            }}
                          >
                            관리자로 변경
                          </Button>
                          <Button
                            size='sm'
                            color='secondary'
                            onClick={() => {
                              setConfirmModal({
                                isOpen: true,
                                title: '팀원 삭제',
                                message: `${member.nickname}님을 팀에서 제거하시겠습니까?`,
                                onConfirm: () => {
                                  setConfirmModal((prev) => ({ ...prev, isOpen: false }));
                                  handleDeleteMember(member.user_id);
                                },
                              });
                            }}
                          >
                            <IoTrash className='w-4 h-4' />
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 초대 링크 모달 */}
      {showInviteModal && (
        <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
          <div className='bg-white rounded-xl p-6 max-w-md w-full mx-4'>
            <h3 className='text-lg font-semibold mb-4'>초대 링크</h3>
            <p className='text-sm text-gray-600 mb-4'>
              아래 링크를 팀원에게 공유하여 초대할 수 있습니다.
            </p>
            <div className='bg-gray-50 p-3 rounded-lg mb-4'>
              <p className='text-sm text-gray-700 break-all'>{inviteUrl}</p>
            </div>
            <div className='flex gap-3'>
              <Button
                color='primary'
                onClick={handleCopyInviteLink}
                className='flex-1'
              >
                링크 복사
              </Button>
              <Button
                variant='outline'
                onClick={() => setShowInviteModal(false)}
                className='flex-1'
              >
                닫기
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 확인 모달 */}
      <ConfirmModal
        {...confirmModal}
        onClose={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
        confirmText='확인'
        cancelText='취소'
        confirmColor='primary'
      />
    </>
  );
};

export default RetroTeamMembers;
