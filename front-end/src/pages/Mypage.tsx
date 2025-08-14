import { useEffect, useState } from 'react';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { IoMdMenu } from 'react-icons/io';
import useUserStore from '../store/useUserStore';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { SEO } from '../components/SEO';
// import axiosInstance from '@/lib/axios';
import { Button } from '@/components/atoms/Button';
import { FormRow } from '@/components/organisms/FormRow';

import ProfileSection from '../components/templates/ProfileSection';
import ProfileConfirmModal from '../components/templates/ProfileConfirmModal';
import ConfirmModal from '@/components/organisms/ConfirmModal';
import BadCat from '@/components/atoms/ErrorCatAnimation';
import type { AxiosError } from 'axios';
import { userService } from '@/services/userService';
import { gitService } from '@/services/gitService';
import type { GitGetItem, GitPostRequest } from '@/types/git';
import type { ApiErrorResponse } from '@/types/apiErrorResponse';

const Mypage = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { userInfo, setUserInfo, clearUserInfo } = useUserStore();
  const navigate = useNavigate();

  const handleLogoutButton = async () => {
    try {
      // 1. 서버에 로그아웃 요청
      await userService.logout(
        () => {
          // 2. 클라이언트 상태 초기화
          clearUserInfo();
          toast.success('로그아웃되었습니다.');
          // 3. 랜딩 페이지로 리다이렉트
          window.location.replace('/landing');
        },
        (error: ApiErrorResponse) => {
          // console.error('로그아웃 실패:', error);
          if (error instanceof Error) {
            if (error.message === '서버 연결 실패') {
              toast.error('잠시 후 다시 시도해주세요.');
              return;
            }
            if (error.message === 'UNAUTHORIZED') {
              navigate('/landing');
              return;
            }
          }
          if ((error as unknown as AxiosError)?.response?.status === 400) {
            toast.error('잘못된 요청입니다.');
            return;
          }
          // 그 외의 모든 에러는 에러 페이지로 이동
          navigate('/error');
        }
      );
    } catch (error) {
      // console.error('로그아웃 중 에러 발생:', error);
      navigate('/error');
    }
  };

  // 모달 상태
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [isEditingNickname, setIsEditingNickname] = useState(false);
  const [tempNickname, setTempNickname] = useState('');
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  // 액세스 토큰 관리 상태
  type Provider = 'GitHub' | 'GitLab';
  interface AccessTokenItem { id: number; provider: Provider; token: string }
  const [tokens, setTokens] = useState<AccessTokenItem[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProvider, setNewProvider] = useState<Provider>('GitHub');
  const [newToken, setNewToken] = useState('');
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);

  // 제공자별 보유 여부
  const hasGitHub = tokens.some((t) => t.provider === 'GitHub');
  const hasGitLab = tokens.some((t) => t.provider === 'GitLab');

  // 프로필 변경 버튼
  const handleProfileChange = (file: File) => {
    setPendingFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setIsModalOpen(true);
  };

  // 토큰 초기 로드
  useEffect(() => {
    gitService.getGit(
      (data) => {
        const mapped: AccessTokenItem[] = data.map((g: GitGetItem) => ({
          id: g.tokenId,
          provider: g.type === 'GITHUB' ? 'GitHub' : 'GitLab',
          token: g.accessToken,
        }));
        setTokens(mapped);
        
        // 토큰이 없으면 모달 띄우기
        if (mapped.length === 0) {
          // Mypage에서는 이미 토큰 등록 폼이 보이므로 모달은 띄우지 않음
          // 대신 토스트 메시지로 안내
          toast.info('Git 토큰을 등록해주세요.');
        }
      },
      (error) => {
        console.error('Git 토큰 정보 조회 실패:', error);
        // 에러 발생 시에도 토스트 메시지로 안내
        toast.info('Git 토큰을 등록해주세요.');
      }
    );
  }, []);

  // 사용자 정보 조회 : zustand에 없다면 사용자 정보 조회 api 호출
  useEffect(() => {
    if (!userInfo) {
      userService
        .getUser()
        .then((response) => {
          if (response && response.data) {
            setUserInfo(response.data);
          } else {
            console.error('사용자 정보 응답 구조가 올바르지 않습니다:', response);
          }
        })
        .catch((err) => {
          console.error('사용자 정보 조회 실패:', err);
          // 로그인이 필요한 경우 로그인 페이지로 이동
          navigate('/landing');
        });
    }
  }, [userInfo, setUserInfo, navigate]);

  // 모달에서 확인 시 프로필 업데이트
  const handleConfirmChange = async () => {
    if (pendingFile && userInfo) {
      try {
        // userService를 통해 프로필 업데이트
        await userService.updateUser({ profileImgFile: pendingFile });

        // 최신 사용자 정보 재조회
        const fresh = (await userService.getUser()).data;
        setUserInfo(fresh);

        toast.success('프로필이 변경되었습니다.');
        setPendingFile(null);
      } catch (error) {
        toast.error('프로필 변경에 실패했습니다. 다시 시도해주세요.');
        // console.error('프로필 변경 실패:', error);
      }
    }

    setIsModalOpen(false);
  };

  // 기본 프로필로 변경
  const handleOpenResetModal = () => {
    // console.log('Reset modal open!');
    setIsResetModalOpen(true);
  };

  // 기본 프로필 모달에서 확인 시
  const handleConfirmReset = () => {
    if (userInfo) {
      setUserInfo({ ...userInfo, profile: null });
      toast.success('기본 프로필로 변경되었습니다.');
    }
    setIsResetModalOpen(false);
  };

  const maskToken = (value: string) => {
    if (!value) return '';
    const tail = value.slice(-4);
    return '•'.repeat(Math.max(8, value.length - 4)) + tail;
  };

  const handleAddTokenClick = () => {
    setShowAddForm(true);
    // 기본 선택: 아직 없는 제공자 우선
    if (hasGitHub && !hasGitLab) {
      setNewProvider('GitLab');
    } else if (!hasGitHub && hasGitLab) {
      setNewProvider('GitHub');
    } else {
      setNewProvider('GitHub');
    }
    setNewToken('');
  };

  const handleRegisterToken = () => {
    const token = newToken.trim();
    if (!token) {
      toast.error('액세스 토큰을 입력해주세요.');
      return;
    }
    // 제공자별 1개 제한 검증
    if (newProvider === 'GitHub' && hasGitHub) {
      toast.warning('이미 GitHub 토큰이 등록되어 있습니다. 하나의 GitHub 토큰만 등록할 수 있습니다.');
      return;
    }
    if (newProvider === 'GitLab' && hasGitLab) {
      toast.warning('이미 GitLab 토큰이 등록되어 있습니다. 하나의 GitLab 토큰만 등록할 수 있습니다.');
      return;
    }
    const payload: GitPostRequest = {
      type: newProvider === 'GitHub' ? 'GITHUB' : 'GITLAB',
      accessToken: token,
    };
    gitService.postGit(
      payload,
      () => {
        gitService.getGit(
          (data) => {
            const mapped: AccessTokenItem[] = data.map((g) => ({
              id: g.tokenId,
              provider: g.type === 'GITHUB' ? 'GitHub' : 'GitLab',
              token: g.accessToken,
            }));
            setTokens(mapped);
          },
          () => {}
        );
        toast.success(`${newProvider} 액세스 토큰이 등록되었습니다.`);
        setShowAddForm(false);
        setNewToken('');
      },
      (error) => {
        toast.error(error?.message || '등록에 실패했습니다.');
      }
    );
  };

  const handleDeleteToken = (id: number) => {
    setDeleteTargetId(id);
  };

  const confirmDeleteToken = () => {
    if (deleteTargetId == null) return;
    gitService.deleteGit(
      deleteTargetId,
      () => {
        setTokens((prev) => prev.filter((t) => t.id !== deleteTargetId));
        setDeleteTargetId(null);
        toast.success('액세스 토큰이 삭제되었습니다.');
      },
      (error) => {
        setDeleteTargetId(null);
        toast.error(error?.message || '삭제에 실패했습니다.');
      }
    );
  };

  return (
    <>
      <SEO title='마이페이지 | Loggle' description='로글의 마이페이지입니다.' />
      <div className='w-full min-h-screen flex flex-row bg-[#F4F4F4]'>
        {/* Sidebar */}
        <div className='hidden lg:block w-[14.875rem] shrink-0'>
          <Sidebar />
        </div>
        <MSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* 메인 컨텐츠 */}
        <div className='flex-1 min-w-0 flex flex-col overflow-y-auto'>
          {/* 헤더 */}
          <div className='sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-gray-200/50 px-4 lg:px-8 py-4'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-3'>
                {/* 모바일 메뉴 버튼 */}
                <Button
                  variant="icon"
                  onClick={() => setIsSidebarOpen(true)}
                  className='lg:hidden'
                >
                  <IoMdMenu className='w-6 h-6' />
                </Button>
                <h1 className='text-xl font-semibold text-gray-800 hidden sm:block'>
                  마이페이지
                </h1>
              </div>

              <div className='flex items-center gap-2'>
                <Button
                  size='sm'
                  color='primary'
                  onClick={handleLogoutButton}
                  className='w-[6.25rem] h-[2.25rem]'
                >
                  로그아웃
                </Button>
              </div>
            </div>
          </div>

          {/* 본문 */}
          <div className='flex-1 px-4 lg:px-8 py-6'>
            <div className='mt-4 flex justify-center'>
              <div className='w-full lg:w-[87.5rem] flex flex-col lg:flex-row gap-6'>
                {/* 왼쪽: 프로필 */}
                <section className='flex-1 lg:max-w-sm bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col items-center'>
                  <h2 className='text-lg font-medium text-gray-800 mb-6 flex items-center gap-2 self-start'>
                    <div className='w-1 h-6 bg-stone-600 rounded-full'></div>
                    프로필 사진
                  </h2>

                  <ProfileSection
                    profileUrl={userInfo?.profile}
                    onChangeProfile={handleProfileChange}
                    onResetProfile={handleOpenResetModal}
                  />

                  <button
                    type='button'
                    onClick={() => setIsWithdrawModalOpen(true)}
                    className='self-start mt-10 text-sm text-gray-500 underline underline-offset-2 hover:text-gray-700'
                  >
                    회원 탈퇴
                  </button>
                </section>

                {/* 오른쪽: 개인정보 */}
                <section className='flex-[2] bg-white rounded-2xl shadow-sm border border-gray-100 p-6'>
                  <h2 className='text-lg font-medium text-gray-800 mb-4 flex items-center gap-2'>
                    <div className='w-1 h-6 bg-stone-600 rounded-full'></div>
                    개인 정보 수정
                  </h2>

                  <div className='space-y-4'>
                    <FormRow
                      label='이메일'
                      value={userInfo?.email}
                      disabledInput
                    />
                    {!isEditingNickname ? (
                      <FormRow
                        label='닉네임'
                        value={userInfo?.nickname}
                        disabledInput
                        buttonText='변경'
                        onButtonClick={() => {
                          setIsEditingNickname(true);
                          setTempNickname(userInfo?.nickname || '');
                        }}
                      />
                    ) : (
                      <FormRow
                        label='닉네임'
                        value={tempNickname}
                        buttonText='저장'
                        onButtonClick={async (nickname) => {
                          const next = nickname.trim();
                          if (!next) {
                            toast.error('닉네임을 입력해주세요.');
                            return;
                          }
                          try {
                            await userService.updateUser({ nickname: next });
                            const fresh = (await userService.getUser()).data;
                            setUserInfo(fresh);
                            toast.success('닉네임이 변경되었습니다.');
                            setIsEditingNickname(false);
                          } catch (e) {
                            toast.error('닉네임 변경에 실패했습니다.');
                          }
                        }}
                      />
                    )}
                    {/* 액세스 토큰 관리 */}
                    <div className='mt-6'>
                                            <h3 className='text-base font-medium text-gray-800 mb-3'>액세스 토큰<p className='text-[11px] text-gray-500 ml-1'>GitHub 및 GitLab 토큰은 각 1개만 등록할 수 있습니다.</p></h3>
                      
                      <div className='space-y-2'>
                        {tokens.length === 0 ? (
                          <div className='text-sm text-gray-500'>등록된 토큰이 없습니다.</div>
                        ) : (
                          tokens.map((t) => (
                            <div key={`${t.id}-${t.provider}`} className='flex items-center gap-2 border rounded-lg px-3 py-2'>
                              <span className='px-2 py-0.5 text-xs rounded bg-gray-100 text-gray-700'>{t.provider}</span>
                              <input
                                type='text'
                                value={maskToken(t.token)}
                                readOnly
                                className='flex-1 text-sm bg-transparent outline-none'
                              />
                              <Button
                                size='xs'
                                variant='outline'
                                onClick={() => handleDeleteToken(t.id)}
                                className='text-xs px-2 py-1'
                              >
                                삭제
                              </Button>
                            </div>
                          ))
                        )}
                      </div>

                      {!showAddForm ? (
                        <div className='mt-3'>
                          <Button
                            size='xs'
                            variant='outline'
                            onClick={handleAddTokenClick}
                            className='text-xs px-3 py-2'
                          >
                            + 추가
                          </Button>
                        </div>
                      ) : (
                        <div className='mt-3 space-y-3'>
                          <div className='flex items-center gap-2'>
                            <select
                              value={newProvider}
                              onChange={(e) => setNewProvider(e.target.value as Provider)}
                              className='text-sm border rounded px-2 py-1'
                            >
                              <option value='GitHub'>GitHub</option>
                              <option value='GitLab'>GitLab</option>
                            </select>
                            <input
                              type='text'
                              placeholder='액세스 토큰 입력'
                              value={newToken}
                              onChange={(e) => setNewToken(e.target.value)}
                              className='flex-1 text-sm border rounded px-3 py-2'
                            />
                            <Button
                              size='xs'
                              color='primary'
                              variant='outline'
                              onClick={handleRegisterToken}
                              className='text-xs px-3 py-2'
                            >
                              등록하기
                            </Button>
                            <Button
                              size='xs'
                              variant='outline'
                              onClick={() => setShowAddForm(false)}
                              className='text-xs px-3 py-2'
                            >
                              취소
                            </Button>
                          </div>
                          <div className="text-right">
                            <a href="/token-guide" target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">
                              토큰 생성 가이드 보기
                            </a>
                          </div>
                        </div>
                      )}
                    </div>

                    
                  </div>
                </section>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 프로필 변경 모달 */}
      <ProfileConfirmModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleConfirmChange}
        previewUrl={previewUrl}
      />

      {/* 기본 프로필 변경 확인 모달 */}
      <ConfirmModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        onConfirm={handleConfirmReset}
        title='기본 프로필로 변경'
        message='현재 프로필을 삭제할까요?'
        confirmText='삭제'
        cancelText='취소'
        confirmColor='secondary'
      >
        <div className='flex flex-col items-center justify-center space-y-3'>
          <BadCat />
          <p className='text-sm text-red-400'>
            기본 프로필로 변경하면,현재 프로필은 삭제돼요!
          </p>
        </div>
      </ConfirmModal>

      {/* 토큰 삭제 확인 모달 */}
      <ConfirmModal
        isOpen={deleteTargetId !== null}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={confirmDeleteToken}
        title='토큰 삭제'
        message='선택한 액세스 토큰을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.'
        confirmText='삭제'
        cancelText='취소'
        confirmColor='secondary'
      />

      {/* 회원 탈퇴 확인 모달 */}
      <ConfirmModal
        isOpen={isWithdrawModalOpen}
        onClose={() => setIsWithdrawModalOpen(false)}
        onConfirm={() => userService.withdrawUser(
          () => {
            clearUserInfo();
            toast.success('회원 탈퇴가 완료되었습니다.');
            setIsWithdrawModalOpen(false);
            navigate('/landing');
          },
          (error) => {
            toast.error(error?.message || '탈퇴에 실패했습니다.');
            setIsWithdrawModalOpen(false);
          }
        )}
        title='회원 탈퇴'
        message='정말로 탈퇴하시겠습니까? 이 작업은 되돌릴 수 없습니다.'
        confirmText='탈퇴'
        cancelText='취소'
        confirmColor='secondary'
      />
    </>
  );
};

export default Mypage;
