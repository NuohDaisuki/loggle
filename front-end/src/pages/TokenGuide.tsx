import { useState, type FC, type ReactNode } from 'react';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '@/components/SEO';
import { IoMdMenu } from 'react-icons/io';
import { IoChevronDown } from 'react-icons/io5';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// --- Data --- //
const introContent = `이 가이드는 제공된 이미지 시퀀스를 기반으로 GitHub, GitLab 및 SSAFY Git에서 개인 액세스 토큰을 생성하는 방법을 설명합니다.`

const sectionsData = [
  {
    key: 'ssafy-git',
    title: 'SSAFY Git 개인 액세스 토큰',
    content: `SSAFY Git에서 개인 액세스 토큰을 생성하려면 다음 단계를 따르세요:

1.  **사용자 설정으로 이동**: 오른쪽 상단의 사용자 아바타를 클릭하고 "Preferences"를 선택합니다.\
    ![SSAFY Git Step 1](/token-guide-assets/ssafy-git/1.png)
2.  **액세스 토큰**: 왼쪽 사이드바에서 "Access Tokens"를 클릭합니다.\
    ![SSAFY Git Step 2](/token-guide-assets/ssafy-git/2.png)
3.  **새 토큰 생성**: "Token name"을 제공하고 선택적으로 "Expiration date"를 설정합니다.
4.  **범위 선택**: 토큰에 필요한 범위(권한)를 선택합니다. (read_api, read_user, read_repository, read_virtual_registry)\
    ![SSAFY Git Step 3](/token-guide-assets/ssafy-git/3.png)
5.  **개인 액세스 토큰 생성**: "Create personal access token" 버튼을 클릭합니다.
6.  **토큰 복사**: **중요!** 생성된 토큰을 즉시 복사하세요. 이 페이지를 벗어나면 다시 볼 수 없습니다. 안전하게 보관하세요.\
    ![SSAFY Git Step 4](/token-guide-assets/ssafy-git/4.png)`,
  },
  {
    key: 'github',
    title: 'GitHub 개인 액세스 토큰',
    content: `GitHub에서 개인 액세스 토큰을 생성하려면 다음 단계를 따르세요:

1.  **설정으로 이동**: GitHub 프로필로 이동하여 오른쪽 상단의 프로필 사진을 클릭하고 "Settings"를 선택합니다.\
    ![GitHub Step 1](/token-guide-assets/github/1.png)
2.  **개발자 설정**: 왼쪽 사이드바에서 아래로 스크롤하여 "Developer settings"를 클릭합니다.\
    ![GitHub Step 2](/token-guide-assets/github/2.png)
3.  **개인 액세스 토큰**: "Developer settings" 아래에서 "Personal access tokens"를 선택합니다.
4.  **새 토큰 생성**: "Generate new token" 버튼을 클릭합니다.\
    ![GitHub Step 3](/token-guide-assets/github/3.png)
5.  **토큰 이름**: 토큰에 이름(예: "Loggle")을 지정합니다.
6.  **범위 선택**: 토큰에 필요한 범위(권한)를 선택합니다. 보안 위험을 최소화하기 위해 필요한 권한만 선택하세요. (Commit statuses: Read-only, Contents: Read-only)\
    ![GitHub Step 4](/token-guide-assets/github/4.png)
    ![GitHub Step 5](/token-guide-assets/github/5.png)
7.  **토큰 생성**: 페이지 하단의 "Generate token" 버튼을 클릭합니다.
8.  **토큰 복사**: **중요!** 생성된 토큰을 즉시 복사하세요. 이 페이지를 벗어나면 다시 볼 수 없습니다. 안전하게 보관하세요.\
    ![GitHub Step 6](/token-guide-assets/github/6.png)`,
  },
  {
    key: 'gitlab',
    title: 'GitLab 개인 액세스 토큰',
    content: `GitLab에서 개인 액세스 토큰을 생성하려면 다음 단계를 따르세요:

1.  **사용자 설정으로 이동**: 오른쪽 상단의 사용자 아바타를 클릭하고 "Preferences"를 선택합니다.\
    ![GitLab Step 1](/token-guide-assets/gitlab/1.png)
2.  **액세스 토큰**: 왼쪽 사이드바에서 "Access Tokens"를 클릭합니다.\
    ![GitLab Step 2](/token-guide-assets/gitlab/2.png)
3.  **새 토큰 생성**: "Token name"을 제공하고 선택적으로 "Expiration date"를 설정합니다.
4.  **범위 선택**: 토큰에 필요한 범위(권한)를 선택합니다. (read_user, read_repository, read_virtual_registry, read_registry, read_api)\
    ![GitLab Step 3](/token-guide-assets/gitlab/3.png)
5.  **개인 액세스 토큰 생성**: "Create personal access token" 버튼을 클릭합니다.
6.  **토큰 복사**: **중요!** 생성된 토큰을 즉시 복사하세요. 이 페이지를 벗어나면 다시 볼 수 없습니다. 안전하게 보관하세요.\
    ![GitLab Step 4](/token-guide-assets/gitlab/4.png)`,
  },
];

// --- Custom Markdown Components --- //
const markdownComponents = {
  ol: ({ children }: { children?: ReactNode }) => (
    <ol className="list-none p-0 my-4 space-y-6">{children}</ol>
  ),
  li: ({ children }: { children?: ReactNode }) => (
    <li className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
      <div className="flex-1 text-gray-800 leading-relaxed">{children}</div>
    </li>
  ),
  img: ({ ...props }) => (
    <img
      className="block my-4 rounded-lg shadow-md border border-gray-200 max-w-full h-auto"
      {...props}
      alt={props.alt || 'Guide image'}
    />
  ),
  p: ({ children }: { children?: ReactNode }) => <p className="my-2">{children}</p>,
  strong: ({ children }: { children?: ReactNode }) => (
    <strong className="font-semibold text-primary-dark">{children}</strong>
  ),
};

// --- Collapsible Section Component --- //
interface CollapsibleSectionProps {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  children: ReactNode;
}

const CollapsibleSection: FC<CollapsibleSectionProps> = ({ title, isOpen, onToggle, children }) => (
  <div className="border border-gray-200 rounded-xl overflow-hidden transition-all duration-300">
    <button
      type="button"
      onClick={onToggle}
      className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 focus:outline-none"
    >
      <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
      <IoChevronDown
        className={`w-5 h-5 text-gray-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
      />
    </button>
    {isOpen && (
      <div className="p-4 md:p-6 bg-white">
        <div className="prose prose-sm md:prose-base max-w-none">
          {children}
        </div>
      </div>
    )}
  </div>
);

// --- Main Page Component --- //
const TokenGuide = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [openSection, setOpenSection] = useState<string | null>(null);

  const handleToggle = (key: string) => {
    setOpenSection(openSection === key ? null : key);
  };

  return (
    <>
      <SEO
        title='토큰 생성 가이드 | Loggle'
        description='GitHub, GitLab, SSAFY Git의 개인 액세스 토큰 생성 가이드입니다.'
      />
      <div className='w-full h-screen flex bg-gradient-to-br from-gray-50 to-gray-100'>
        <div className='hidden lg:block w-[14.875rem] flex-shrink-0'>
          <Sidebar />
        </div>
        <MSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

        <div className='flex-1 flex flex-col min-w-0'>
          <div className='sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-gray-200/50 px-4 lg:px-8 py-4'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-3'>
                <button
                  onClick={() => setIsSidebarOpen(true)}
                  className='lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200'
                >
                  <IoMdMenu className='w-6 h-6 text-gray-600' />
                </button>
                <h1 className='text-xl font-semibold text-gray-800 hidden sm:block'>
                  토큰 생성 가이드
                </h1>
              </div>
            </div>
          </div>

          <div className='flex-1 overflow-y-auto px-4 lg:px-8 py-6'>
            <div className="max-w-4xl mx-auto space-y-4">
              <p className="text-center text-gray-600 mb-8">{introContent}</p>
              {sectionsData.map((section) => (
                <CollapsibleSection
                  key={section.key}
                  title={section.title}
                  isOpen={openSection === section.key}
                  onToggle={() => handleToggle(section.key)}
                >
                  <ReactMarkdown components={markdownComponents} remarkPlugins={[remarkGfm]}>
                    {section.content}
                  </ReactMarkdown>
                </CollapsibleSection>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default TokenGuide;
