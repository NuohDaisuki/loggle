import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

// 타입 정의
interface RetroFolderRequest {
  retro_project_id: number;
  title: string;
  description: string;
  template: string;
}

interface ApiResponse {
  message: string;
  data: null;
}

type TemplateType = 'kpt' | 'til' | 'css' | 'free';

interface TemplateOption {
  id: TemplateType;
  name: string;
  description: string;
}

const RetroTeamFolderCreate: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();

  // 상태 관리
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateType>('kpt');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // 템플릿 옵션
  const templateOptions: TemplateOption[] = [
    {
      id: 'kpt',
      name: 'KPT 회고',
      description:
        'Keep : 좋았던 것, 유지할 것\nProblem : 개선이 필요한 것\nTry : 다음에 시도해볼 것',
    },
    {
      id: 'til',
      name: 'TIL 회고',
      description:
        '오늘배운 : 오늘 무엇을 배웠는지\n궁금한 점 : 나는 무엇이 궁금한지\n느낀점 : 무엇을 느꼈는지',
    },
    {
      id: 'css',
      name: 'CSS 회고',
      description:
        'Continue : 계속하고자 하는 것\nStop : 그만 두고자 하는 것\nStart : 새롭게 시작하고자 하는 것',
    },
    {
      id: 'free',
      name: '자유 형식 회고',
      description: '자유로운 형식으로 작성하는 회고',
    },
  ];

  // API 호출 함수
  const createRetroFolder = async (
    data: RetroFolderRequest
  ): Promise<ApiResponse> => {
    const response = await fetch('/api/v1/retro-folders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('회고 폴더 생성에 실패했습니다.');
    }

    return response.json();
  };

  // 폼 제출 핸들러
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      alert('회고 제목을 입력해주세요.');
      return;
    }

    if (!projectId) {
      alert('프로젝트 ID가 없습니다.');
      return;
    }

    setIsLoading(true);

    try {
      const requestData: RetroFolderRequest = {
        retro_project_id: parseInt(projectId),
        title: title.trim(),
        description: description.trim(),
        template: selectedTemplate,
      };

      const result = await createRetroFolder(requestData);

      alert(result.message);
      navigate(`/projects/${projectId}/retro-folders`);
    } catch (error) {
      console.error('Error creating retro folder:', error);
      alert('회고 폴더 생성 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className='flex min-h-screen bg-gray-50'>
      {/* 사이드바 */}
      <div className='w-52 bg-white shadow-sm border-r border-gray-200'>
        <div className='p-5'>
          <div className='text-2xl font-bold text-gray-800 mb-8'>Loggle</div>
          <nav className='space-y-2'>
            <div className='flex items-center px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-md cursor-pointer'>
              <span className='ml-2'>개발일지</span>
            </div>
            <div className='flex items-center px-3 py-2 bg-blue-600 text-white rounded-md'>
              <span className='ml-2'>회고</span>
            </div>
            <div className='flex items-center px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-md cursor-pointer'>
              <span className='ml-2'>마이페이지</span>
            </div>
            <div className='flex items-center px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-md cursor-pointer'>
              <span className='ml-2'>HELP</span>
            </div>
          </nav>
        </div>
      </div>

      {/* 메인 콘텐츠 */}
      <div className='flex-1 p-8'>
        <h1 className='text-3xl font-bold text-gray-800 mb-8'>
          로그 만들기 프로젝트
        </h1>

        <div className='max-w-4xl bg-white rounded-lg shadow-sm border border-gray-200 p-6'>
          <h2 className='text-2xl font-semibold text-gray-800 mb-6'>
            새 회고 폴더 생성
          </h2>

          <form onSubmit={handleSubmit} className='space-y-6'>
            {/* 회고 제목 */}
            <div>
              <label
                htmlFor='title'
                className='block text-sm font-medium text-gray-700 mb-2'
              >
                회고 제목
              </label>
              <input
                id='title'
                type='text'
                className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                placeholder='6주차 회고'
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            {/* 회고 설명 */}
            <div>
              <label
                htmlFor='description'
                className='block text-sm font-medium text-gray-700 mb-2'
              >
                회고 설명
              </label>
              <textarea
                id='description'
                className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none'
                placeholder='아버지댁 회고 입니다만서. 회고글을동베하였습.'
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>

            {/* 템플릿 선택 */}
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-4'>
                회고 템플릿 선택
              </label>
              <div className='grid grid-cols-2 gap-4'>
                {templateOptions.map((template) => (
                  <div
                    key={template.id}
                    className={`
                      border-2 rounded-lg p-4 cursor-pointer transition-all duration-200
                      ${
                        selectedTemplate === template.id
                          ? 'border-yellow-400 bg-yellow-50 shadow-sm'
                          : 'border-gray-200 hover:border-blue-300 hover:shadow-sm'
                      }
                    `}
                    onClick={() => setSelectedTemplate(template.id)}
                  >
                    <h3 className='text-lg font-semibold text-gray-800 mb-2'>
                      {template.name}
                    </h3>
                    <div className='text-sm text-gray-600 leading-relaxed'>
                      {template.description.split('\n').map((line, index) => (
                        <div key={index} className='mb-1'>
                          {line}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 제출 버튼 */}
            <div className='flex justify-end pt-4'>
              <button
                type='submit'
                className={`
                  px-6 py-2 rounded-md font-medium text-white transition-colors duration-200
                  ${
                    isLoading
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2'
                  }
                `}
                disabled={isLoading}
              >
                {isLoading ? '생성 중...' : '생성 완료'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RetroTeamFolderCreate;
