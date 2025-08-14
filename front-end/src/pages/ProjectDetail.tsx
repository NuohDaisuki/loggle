import { Button } from '@/components/atoms/Button';
import ConfirmModal from '@/components/organisms/ConfirmModal';
import MSidebar from '@/components/organisms/MSidebar';
import Sidebar from '@/components/organisms/WSidebar';
import { SEO } from '@/components/SEO';
import { Icon } from '@/components/atoms/Icon';
import { useEffect, useMemo, useState } from 'react';
import { IoIosArrowBack, IoIosArrowForward, IoMdMenu } from 'react-icons/io';
import { useParams } from 'react-router-dom';
import { projectService } from '@/services/projectService';
import { devlogService } from '@/services/devlogService';
import { useNavigate } from 'react-router-dom';
import BlogSummaryModal from '@/components/organisms/BlogSummaryModal';
import type { ProjectDetailItem } from '@/types/project';
import type { DevlogsGetItem } from '@/types/devlog';
import { toast } from 'react-toastify';
import LogoutButton from '@/components/atoms/LogoutButton';

const ProjectDetail = () => {
  const { id } = useParams<{ id: string }>();
  const projectId = useMemo(() => {
    if (!id) return NaN;
    return parseInt(id, 10);
  }, [id]);

  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [project, setProject] = useState<ProjectDetailItem | null>(null);
  const [devlogs, setDevlogs] = useState<DevlogsGetItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDevlogsLoading, setIsDevlogsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showBlogModal, setShowBlogModal] = useState(false);
  const [showRepositoryDropdown, setShowRepositoryDropdown] = useState(false);

  // 즐겨찾기
  // const handleToggleFavorite = (id: number) => {
  //   console.log('즐겨찾기 토글 로직 구현 예정');
  // };

  // 페이지네이션 및 정렬 상태
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState<'latest' | 'oldest'>('latest');
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState<{
    startDate: string;
    endDate: string;
  } | null>(null);
  const [tempDateFilter, setTempDateFilter] = useState<{
    startDate: string;
    endDate: string;
  } | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const logsPerPage = 5;

  // 프로젝트 상세 정보 API 호출
  useEffect(() => {
    if (!id) {
      setError('프로젝트 ID가 없습니다.');
      return;
    }

    setIsLoading(true);
    setError(null);

    projectService.getProjectDetail(
      projectId,
      (data) => {
        console.log('프로젝트 상세 정보 로드 성공:', data);
        setProject(data);
        setIsLoading(false);
      },
      (error) => {
        console.error('프로젝트 상세 정보 로드 실패:', error);
        setError('프로젝트 정보를 불러오는데 실패했습니다.');
        setIsLoading(false);
      }
    );
  }, [id, projectId]);

  // 프로젝트별 개발일지 목록 API 호출
  useEffect(() => {
    if (!projectId || isNaN(projectId)) return;

    setIsDevlogsLoading(true);

    devlogService.getProjectDevlogs(
      projectId,
      (data) => {
        console.log('프로젝트별 개발일지 목록 로드 성공:', data);
        setDevlogs(data);
        setIsDevlogsLoading(false);
      },
      (error) => {
        console.error('프로젝트별 개발일지 목록 로드 실패:', error);
        setDevlogs([]);
        setIsDevlogsLoading(false);
      }
    );
  }, [projectId]);

  // 레포지토리 드롭다운 외부 클릭 시 닫기
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.repository-dropdown')) {
        setShowRepositoryDropdown(false);
      }
    };

    if (showRepositoryDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showRepositoryDropdown]);

  // 정렬 및 필터링된 로그
  const filteredAndSortedLogs = useMemo(() => {
    // 프로젝트 ID로 1차 필터링 (API에서 필터되지 않았을 경우 대비)
    let filtered = devlogs.filter((log) => log.devlogProjectId === projectId);

    // 검색 필터링
    if (searchTerm) {
      filtered = filtered.filter(
        (log) =>
          log.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.tags.some((tag) =>
            tag.toLowerCase().includes(searchTerm.toLowerCase())
          )
      );
    }

    // 날짜 필터링
    if (dateFilter) {
      filtered = filtered.filter((log) => {
        const logDate = new Date(log.createdAt);
        const startDate = new Date(dateFilter.startDate);
        const endDate = new Date(dateFilter.endDate);
        return logDate >= startDate && logDate <= endDate;
      });
    }

    // 정렬
    const sorted = [...filtered].sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return sortBy === 'latest' ? dateB - dateA : dateA - dateB;
    });

    return sorted;
  }, [devlogs, projectId, searchTerm, sortBy, dateFilter]);

  // 페이지네이션된 로그
  const pagedLogs = useMemo(() => {
    const startIdx = (page - 1) * logsPerPage;
    return filteredAndSortedLogs.slice(startIdx, startIdx + logsPerPage);
  }, [filteredAndSortedLogs, page]);

  const totalPages = Math.ceil(filteredAndSortedLogs.length / logsPerPage);

  // 검색 핸들러
  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setPage(1); // 검색 시 첫 페이지로 이동
  };

  // 정렬 핸들러
  const handleSort = (value: 'latest' | 'oldest') => {
    setSortBy(value);
    setPage(1); // 정렬 시 첫 페이지로 이동
  };

  // 임시 날짜 필터 핸들러
  const handleTempDateChange = (
    field: 'startDate' | 'endDate',
    value: string
  ) => {
    const current = tempDateFilter || { startDate: '', endDate: '' };
    const newFilter = { ...current, [field]: value };
    setTempDateFilter(newFilter);

    // 두 날짜가 모두 선택되었을 때만 실제 필터 적용
    if (newFilter.startDate && newFilter.endDate) {
      setDateFilter(newFilter);
      setPage(1);
    }
  };

  // 날짜 필터 초기화
  const clearDateFilter = () => {
    setDateFilter(null);
    setTempDateFilter(null);
    setPage(1);
  };

  // 드롭다운 외부 클릭 시 닫기
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      const datePickerContainer = target.closest('.date-picker-container');

      // 날짜 입력 필드나 드롭다운 내부가 아닌 곳을 클릭했을 때만 닫기
      if (!datePickerContainer) {
        setShowDatePicker(false);
      }
    };

    if (showDatePicker) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDatePicker]);

  // 개발일지 생성 핸들러
  const handleCreateDevLog = () => {
    navigate('/devlogs/create', { state: { devlogProjectId: projectId } });
  };

  // 프로젝트 수정 핸들러
  const handleEditProject = () => {
    if (typeof window !== 'undefined') {
      window.location.href = `/projects/${project?.devlogProjectId}/modify`;
    }
  };

  // 프로젝트 삭제 핸들러
  const handleDeleteProject = () => {
    // console.log('프로젝트 삭제 로직 구현 예정');
    projectService.deleteProject(
      projectId,
      () => {
        toast.success('프로젝트가 삭제되었습니다.');
        navigate('/projects');
      },
      (error) => {
        toast.error(error.message);
      }
    );
    setShowDeleteModal(false);
  };

  // 오늘 날짜 포맷
  const getTodayString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = (today.getMonth() + 1).toString().padStart(2, '0');
    const day = today.getDate().toString().padStart(2, '0');
    return `${year}년 ${month}월 ${day}일`;
  };

  // 오늘 개발일지가 있는지 확인
  const hasTodayLog = devlogs.some((log) => {
    const logDate = new Date(log.createdAt);
    const today = new Date();
    return logDate.toDateString() === today.toDateString();
  });

  // 로딩 상태
  if (isLoading) {
    return (
      <div className='w-full min-h-screen flex items-center justify-center bg-base-muted-30'>
        <div className='text-center'>
          <div className='text-lg font-medium text-base-muted mb-2'>
            프로젝트 정보를 불러오는 중...
          </div>
          <div className='text-sm text-base-muted'>잠시만 기다려주세요.</div>
        </div>
      </div>
    );
  }

  // 에러 상태
  if (error) {
    return (
      <div className='w-full min-h-screen flex items-center justify-center bg-base-muted-30'>
        <div className='text-center'>
          <div className='text-lg font-medium text-red-600 mb-2'>
            오류가 발생했습니다
          </div>
          <div className='text-sm text-base-muted mb-4'>{error}</div>
          <Button
            size='md'
            color='primary'
            onClick={() => navigate('/projects')}
          >
            프로젝트 목록으로 돌아가기
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <SEO
        title='프로젝트 | Loggle'
        description='로글의 프로젝트 공간입니다.'
      />
      <div className='w-full h-screen flex bg-gradient-to-br from-gray-50 to-gray-100'>
        {/* 데스크톱 Sidebar */}
        <div className='hidden lg:block w-[14.875rem] flex-shrink-0'>
          <Sidebar />
        </div>
        {/* 모바일 Sidebar */}
        <MSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />
        {/* 메인 컨텐츠 영역 */}
        <div className='flex-1 flex flex-col min-w-0'>
          {/* 헤더 영역 */}
          <div className='sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-gray-200/50 px-4 lg:px-8 py-4'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-3'>
                {/* 모바일 메뉴 버튼 */}
                <Button
                  variant='icon'
                  onClick={() => setIsSidebarOpen(true)}
                  className='lg:hidden'
                >
                  <IoMdMenu className='w-6 h-6' />
                </Button>
                <h1 className='text-xl font-semibold text-gray-800 hidden sm:block'>
                  프로젝트 대시보드
                </h1>
              </div>
              <div className='flex items-center gap-2'>
                <LogoutButton />
              </div>
            </div>
          </div>

          {/* 메인 콘텐츠 */}
          <div className='flex-1 overflow-y-auto px-4 lg:px-8 py-6 space-y-6'>
            {/* 프로젝트 상세 정보 섹션 */}
            <section className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6'>
              <div className='flex items-start justify-between mb-4'>
                <div>
                  <h2 className='text-2xl font-bold text-gray-800 mb-1'>
                    {project?.title || '프로젝트 이름'}
                  </h2>
                  <p className='text-gray-600 text-sm'>
                    {project?.description || '프로젝트 설명'}
                  </p>
                </div>
                <div className='flex gap-2 flex-wrap'>
                  <Button
                    size='sm'
                    width='fit'
                    color='primary'
                    onClick={() => setShowBlogModal(true)}
                    className='text-xs font-medium shadow-sm hover:shadow-md transition'
                  >
                    블로그 요약생성
                  </Button>

                  <Button
                    size='sm'
                    width='fit'
                    color='secondary'
                    onClick={handleEditProject}
                    className='text-xs font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-700 transition rounded-md'
                  >
                    프로젝트 수정
                  </Button>

                  <Button
                    size='sm'
                    width='fit'
                    color='secondary'
                    onClick={() => setShowDeleteModal(true)}
                    className='text-xs font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-700 transition rounded-md'
                  >
                    프로젝트 삭제
                  </Button>
                </div>
              </div>
              <div className='text-sm text-gray-600 relative repository-dropdown'>
                <div className='flex items-center gap-2'>
                  <button
                    onClick={() =>
                      setShowRepositoryDropdown(!showRepositoryDropdown)
                    }
                    className='text-primary hover:underline flex items-center gap-1'
                  >
                    {project?.repositories && project.repositories.length > 0
                      ? `${project.repositories.length}개 레포지토리 보기`
                      : '레포지토리 보기'}
                    <Icon
                      name='down'
                      size={16}
                      className={`transition-transform ${
                        showRepositoryDropdown ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>

                {/* 레포지토리 드롭다운 */}
                {showRepositoryDropdown && (
                  <div className='absolute top-full left-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-10 min-w-[300px]'>
                    <div className='p-3 border-b border-gray-100 bg-gray-50'>
                      <h4 className='text-sm font-medium text-gray-700'>
                        연결된 레포지토리
                      </h4>
                    </div>
                    <div className='max-h-48 overflow-y-auto'>
                      {project?.repositories &&
                      project.repositories.length > 0 ? (
                        project.repositories.map((repo, index) => (
                          <div
                            key={index}
                            className='p-3 hover:bg-gray-50 border-b border-gray-100 last:border-b-0'
                          >
                            <div className='flex items-center justify-between'>
                              <div className='flex-1'>
                                <div className='flex items-center gap-2 mb-1'>
                                  <span className='inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-base-muted-30 text-base-foreground border border-base-muted'>
                                    {repo.type}
                                  </span>
                                  <span className='text-sm text-gray-600'>
                                    {repo.url
                                      .split('/')
                                      .pop()
                                      ?.replace('.git', '') || repo.url}
                                  </span>
                                </div>
                                <div className='text-xs text-gray-500 truncate'>
                                  {repo.url}
                                </div>
                              </div>
                              <a
                                href={repo.url}
                                target='_blank'
                                rel='noopener noreferrer'
                                className='ml-3 px-3 py-1 text-xs bg-primary text-white rounded hover:bg-primary/90 transition-colors'
                              >
                                열기
                              </a>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className='p-6 text-center text-gray-500'>
                          <p className='text-sm'>
                            연결된 레포지토리가 없습니다.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* 오늘의 개발일지 섹션 */}
            <section className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6'>
              <h3 className='text-lg font-semibold text-gray-800 mb-4'>
                오늘의 개발일지 ({getTodayString()})
              </h3>

              {hasTodayLog ? (
                // 작성했을 때
                <div className='flex items-center justify-between p-6 bg-gray-50 rounded-xl'>
                  <div className='flex-1'>
                    <p className='text-gray-600 mb-4'>
                      오늘은 이미 "{project?.title}" 프로젝트의 개발일지를
                      작성하셨어요. <br />
                      추가적인 개발일지 작성을 원하시면 아래 버튼을
                      클릭해주세요.
                    </p>
                  </div>
                  <img
                    src='/images/catDone.png' // 작성했을 때 이미지 경로
                    alt='개발일지 작성 완료'
                    className='w-50 h-auto mr-4 hidden sm:block'
                  />
                </div>
              ) : (
                // 작성 안했을 때
                <div className='flex items-center justify-between p-6 bg-gray-50 rounded-xl'>
                  <div className='flex-1'>
                    <p className='text-gray-600 mb-4'>
                      오늘 개발일지를 아직 작성하지 않았어요!
                    </p>
                    <Button
                      size='sm'
                      width='fit'
                      color='primary'
                      onClick={() => setShowCreateModal(true)}
                    >
                      오늘의 개발일지 작성하러 가기
                    </Button>
                  </div>
                  <img
                    src='/images/catLaptop.png' // 작성 안했을 때 이미지 경로
                    alt='개발일지 작성 필요'
                    className='w-50 h-auto mr-4 hidden sm:block'
                  />
                </div>
              )}
            </section>

            {/* 개발일지 기록 섹션 */}
            <section className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6'>
              <div className='flex items-center justify-between mb-6'>
                <h3 className='text-lg font-semibold text-gray-800'>
                  개발일지 기록
                </h3>
                <Button
                  size='sm'
                  width='fit'
                  color='primary'
                  onClick={() => setShowCreateModal(true)}
                >
                  + 개발일지 작성하기
                </Button>
              </div>

              {/* 검색 및 필터 영역 */}
              <div className='flex flex-col sm:flex-row gap-3 mb-6'>
                <div className='flex-1 relative'>
                  <input
                    type='text'
                    placeholder='제목, 태그 검색'
                    value={searchTerm}
                    onChange={(e) => handleSearch(e.target.value)}
                    className='w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent'
                  />
                  <button className='absolute right-3 top-1/2 transform -translate-y-1/2'>
                    <Icon name='help' size={16} className='text-gray-400' />
                  </button>
                </div>
                <div className='relative date-picker-container'>
                  <Button
                    variant='icon'
                    onClick={() => {
                      if (!showDatePicker) {
                        // 드롭다운이 열릴 때 기존 필터 값을 임시 필터에 복사
                        setTempDateFilter(dateFilter);
                      }
                      setShowDatePicker(!showDatePicker);
                    }}
                  >
                    <Icon name='calendar' size={16} />
                  </Button>

                  {/* 날짜 필터 UI */}
                  {showDatePicker && (
                    <div className='absolute top-full right-0 mt-2 z-50'>
                      <div className='bg-white border border-gray-200 rounded-lg shadow-lg p-4 min-w-[280px]'>
                        <div className='flex items-center justify-between mb-3'>
                          <h4 className='text-sm font-medium text-gray-700'>
                            기간 선택
                          </h4>
                          {dateFilter && (
                            <button
                              onClick={clearDateFilter}
                              className='text-xs text-gray-500 hover:text-gray-700'
                            >
                              필터 초기화
                            </button>
                          )}
                        </div>
                        <div className='flex flex-col gap-3'>
                          <div>
                            <label className='block text-xs text-gray-600 mb-1'>
                              시작일
                            </label>
                            <input
                              type='date'
                              value={tempDateFilter?.startDate || ''}
                              className='w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary'
                              onChange={(e) => {
                                handleTempDateChange(
                                  'startDate',
                                  e.target.value
                                );
                              }}
                              onBlur={(e) => {
                                // 포커스가 벗어날 때 약간의 지연을 두고 닫기
                                setTimeout(() => {
                                  const target = e.relatedTarget as Element;
                                  if (
                                    !target?.closest('.date-picker-container')
                                  ) {
                                    setShowDatePicker(false);
                                  }
                                }, 100);
                              }}
                            />
                          </div>
                          <div>
                            <label className='block text-xs text-gray-600 mb-1'>
                              종료일
                            </label>
                            <input
                              type='date'
                              value={tempDateFilter?.endDate || ''}
                              className='w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary'
                              onChange={(e) => {
                                handleTempDateChange('endDate', e.target.value);
                              }}
                              onBlur={(e) => {
                                // 포커스가 벗어날 때 약간의 지연을 두고 닫기
                                setTimeout(() => {
                                  const target = e.relatedTarget as Element;
                                  if (
                                    !target?.closest('.date-picker-container')
                                  ) {
                                    setShowDatePicker(false);
                                  }
                                }, 100);
                              }}
                            />
                          </div>
                        </div>
                        {dateFilter && (
                          <div className='mt-3 text-xs text-gray-600'>
                            선택된 기간:{' '}
                            {new Date(dateFilter.startDate).toLocaleDateString(
                              'ko-KR'
                            )}{' '}
                            ~{' '}
                            {new Date(dateFilter.endDate).toLocaleDateString(
                              'ko-KR'
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                <select
                  value={sortBy}
                  onChange={(e) =>
                    handleSort(e.target.value as 'latest' | 'oldest')
                  }
                  className='px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary'
                >
                  <option value='latest'>최신순</option>
                  <option value='oldest'>오래된순</option>
                </select>
              </div>

              {/* 개발일지 목록 */}
              <div className='space-y-3'>
                {isDevlogsLoading ? (
                  <div className='text-center py-8 text-gray-500'>
                    개발일지 목록을 불러오는 중...
                  </div>
                ) : pagedLogs.length === 0 ? (
                  <div className='text-center py-8 text-gray-500'>
                    {searchTerm || dateFilter
                      ? '검색 결과가 없습니다.'
                      : '아직 작성된 개발일지가 없습니다.'}
                  </div>
                ) : (
                  pagedLogs.map((log) => (
                    <div
                      key={log.devlogId}
                      className='flex items-center gap-4 p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer'
                      onClick={() => navigate(`/devlogs/${log.devlogId}`)}
                    >
                      <button
                        // onClick={() => handleToggleFavorite(log.devlogId)}
                        className='flex-shrink-0'
                        onClick={(e) => {
                          e.stopPropagation();
                          // handleToggleFavorite(log.devlogId);
                        }}
                      >
                        <Icon
                          name={log.favorite ? 'starFilled' : 'star'}
                          size={20}
                          className={
                            log.favorite ? 'text-yellow-400' : 'text-gray-300'
                          }
                        />
                      </button>
                      <div className='flex-1 min-w-0'>
                        <h4 className='font-medium text-gray-800 truncate'>
                          {log.title}
                        </h4>
                        <div className='flex flex-wrap gap-1 mt-1'>
                          {log.tags?.map((tag) => (
                            <span
                              key={tag}
                              className='inline-block px-2 py-1 text-xs bg-base-muted-30 text-base-foreground border border-base-muted rounded-full'
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className='flex-shrink-0 text-sm text-gray-500'>
                        {new Date(log.createdAt).toLocaleDateString('ko-KR', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* 페이지네이션 UI */}
              {totalPages > 1 && (
                <div className='flex justify-center items-center gap-2 pt-4 border-t border-gray-100'>
                  <Button
                    variant='pagination'
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page === 1}
                  >
                    <IoIosArrowBack />
                  </Button>

                  <div className='flex items-center gap-1'>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                      (num) => (
                        <Button
                          key={num}
                          variant='pagination'
                          onClick={() => setPage(num)}
                          active={num === page}
                          className='w-8'
                        >
                          {num}
                        </Button>
                      )
                    )}
                  </div>

                  <Button
                    variant='pagination'
                    onClick={() => setPage(Math.min(totalPages, page + 1))}
                    disabled={page === totalPages}
                  >
                    <IoIosArrowForward />
                  </Button>
                </div>
              )}
            </section>
          </div>
        </div>
      </div>

      {/* 개발일지 생성 확인 모달 */}
      <ConfirmModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onConfirm={handleCreateDevLog}
        title='개발일지 생성'
        message='새로운 개발일지를 생성하시겠습니까?'
        confirmText='생성하기'
        cancelText='취소'
        confirmColor='primary'
      />

      {/* 프로젝트 삭제 확인 모달 */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteProject}
        title='프로젝트 삭제'
        message='정말로 이 프로젝트를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.'
        confirmText='삭제하기'
        cancelText='취소'
        confirmColor='secondary'
      />
      {/*블로그 요약 모달*/}
      <BlogSummaryModal
        isOpen={showBlogModal}
        onClose={() => setShowBlogModal(false)}
        devlogs={devlogs}
      />
    </>
  );
};

export default ProjectDetail;
