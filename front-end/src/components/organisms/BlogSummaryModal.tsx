import { useState } from 'react';
import { useMemo } from 'react';
import { useRef } from 'react';
import { Dialog } from '@headlessui/react';
import { Button } from '@/components/atoms/Button';
import type { DevlogsGetItem } from '@/types/devlog';
import { projectService } from '@/services/projectService'; // postMarkdown가 여기 있다고 가정
import type { ProjectMarkdownResponse } from '@/types/project';
import { useEffect } from 'react';
import { LoadingScreen } from './LoadingScreen';
import { IoCopy } from 'react-icons/io5';
import { toast } from 'react-toastify';

interface BlogSummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  devlogs: DevlogsGetItem[];
}

const BlogSummaryModal = ({
  isOpen,
  onClose,
  devlogs,
}: BlogSummaryModalProps) => {
  const [step, setStep] = useState<
    'select' | 'confirm' | 'generating' | 'summary'
  >('select');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [markdown, setMarkdown] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [keyword, setKeyword] = useState('');
  const headerCheckboxRef = useRef<HTMLInputElement | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setStep('select');
      setSelectedIds([]);
      setMarkdown('');
      setIsGenerating(false);
      setKeyword('');
      setCopied(false);
    }
  }, [isOpen]);

  const filteredDevlogs = useMemo(() => {
    if (!keyword.trim()) return devlogs;
    const lower = keyword.toLowerCase();
    return devlogs.filter(
      (d) =>
        d.title.toLowerCase().includes(lower) ||
        d.tags.some((t) => t.toLowerCase().includes(lower))
    );
  }, [keyword, devlogs]);

  const selectedLogs = devlogs.filter((log) => selectedIds.includes(log.devlogId));
  const selectedCount = selectedIds.length;

  const allVisibleSelected = useMemo(() => {
    return (
      filteredDevlogs.length > 0 &&
      filteredDevlogs.every((d) => selectedIds.includes(d.devlogId))
    );
  }, [filteredDevlogs, selectedIds]);

  const handleToggle = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]
    );
  };

  

  const handleNextStep = () => {
    if (selectedIds.length === 0) return;
    setStep('confirm');
  };

  const handleGenerateMarkdown = () => {
    if (selectedIds.length === 0) return;

    setIsGenerating(true);
    setStep('generating');

    const requestData = { devlogIds: selectedIds };

    projectService.postMarkdown(
      requestData,
      (response: ProjectMarkdownResponse) => {
        setMarkdown(response.data.blogMarkdown); // 마크다운 본문
        setStep('summary');
        console.log(isGenerating);
        setIsGenerating(false);
      },
      (error) => {
        toast.error('요약 생성에 실패했습니다.');
        console.error(error);
        setStep('confirm');
        console.log(isGenerating);
        setIsGenerating(false);
      }
    );
  };

  return (
    <Dialog open={isOpen} onClose={onClose} className='relative z-50'>
      <div className='fixed inset-0 bg-black/30' aria-hidden='true' />
      <div className='fixed inset-0 flex items-center justify-center p-4'>
        <Dialog.Panel className='w-full max-w-2xl rounded-xl bg-white p-6 shadow-lg space-y-4'>
          <Dialog.Title className='text-xl font-bold text-gray-800'>
            블로그 요약 생성
          </Dialog.Title>

          {/* STEP 1: 선택 */}
          {step === 'select' && (
            <>
              <p className='text-sm text-gray-600 mb-2'>개발일지를 선택해주세요.</p>

              <div className='px-2 py-3 gap-3 grid grid-cols-1 md:grid-cols-3 items-center border-b'>
                <input
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder='제목 또는 태그로 검색'
                  className='px-3 py-2 border border-base-muted rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-20 focus:border-primary text-sm md:col-span-2'
                />
                <label className='flex items-center gap-2 md:justify-self-end cursor-pointer'>
                  <input
                    ref={headerCheckboxRef}
                    type='checkbox'
                    checked={allVisibleSelected}
                    onChange={(e) => {
                      if (e.target.checked) {
                        const visibleIds = filteredDevlogs.map((d) => d.devlogId);
                        setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
                      } else {
                        const visibleSet = new Set(filteredDevlogs.map((d) => d.devlogId));
                        setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
                      }
                    }}
                  />
                  <span className='text-sm text-base-foreground'>현재 목록 전체 선택</span>
                </label>
              </div>

              <div className='max-h-64 overflow-y-auto'>
                {filteredDevlogs.length === 0 ? (
                  <div className='p-4 text-center text-base-muted'>표시할 개발일지가 없습니다</div>
                ) : (
                  <ul className='divide-y'>
                    {filteredDevlogs.map((log) => (
                      <li key={log.devlogId} className='flex items-start gap-3 px-1 py-2'>
                        <input
                          id={`chk-devlog-${log.devlogId}`}
                          type='checkbox'
                          checked={selectedIds.includes(log.devlogId)}
                          onChange={() => handleToggle(log.devlogId)}
                          className='mt-1'
                        />
                        <label htmlFor={`chk-devlog-${log.devlogId}`} className='flex-1 cursor-pointer'>
                          <div className='flex flex-wrap items-center gap-2'>
                            <span className='text-sm font-medium text-base-foreground'>{log.title}</span>
                            <span className='text-xs text-base-muted'>{new Date(log.createdAt).toLocaleString()}</span>
                          </div>
                        </label>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className='pt-4 flex items-center justify-between gap-2 border-t'>
                <span className='text-sm text-base-muted'>선택된 개발일지: {selectedCount}개</span>
                <div className='flex items-center gap-2'>
                  <Button size='sm' color='muted' onClick={onClose}>닫기</Button>
                  <Button size='sm' color='primary' onClick={handleNextStep} disabled={selectedCount === 0}>다음</Button>
                </div>
              </div>
            </>
          )}

          {/* STEP 2: 확인 */}
          {step === 'confirm' && (
            <>
              <p className='text-sm text-gray-600 mb-2'>
                다음 개발일지를 선택하셨습니다:
              </p>
              <ul className='list-disc list-inside text-sm text-gray-800 space-y-1 max-h-48 overflow-y-auto'>
                {selectedLogs.map((log) => (
                  <li key={log.devlogId}>{log.title}</li>
                ))}
              </ul>
              <div className='pt-4 flex justify-between gap-2'>
                <Button
                  size='sm'
                  color='muted'
                  onClick={() => setStep('select')}
                >
                  ← 다시 선택
                </Button>
                <Button
                  size='sm'
                  color='primary'
                  onClick={handleGenerateMarkdown}
                >
                  요약 생성하기
                </Button>
              </div>
            </>
          )}

          {/* STEP 3: 생성 중 */}
          {step === 'generating' && (
            <LoadingScreen type='blog-summary' />
          )}

          {/* STEP 4: 요약 결과 */}
          {step === 'summary' && (
            <>
              <p className='text-sm text-gray-600'>
                아래 마크다운 내용을 복사해서 블로그에 붙여넣으세요. 이 창을 벗어나면 다시 볼 수 없어요.
              </p>
              <div className='relative'>
                <div className='bg-gray-50 p-4 rounded-lg max-h-64 overflow-y-auto text-sm text-gray-800 whitespace-pre-wrap'>
                  {markdown}
                </div>
                <button
                  type='button'
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(markdown);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1200);
                      toast.success('마크다운 내용이 복사되었습니다!');
                    } catch (e) {
                      alert('복사에 실패했습니다.');
                    }
                  }}
                  aria-label='마크다운 복사'
                  title={copied ? '복사됨' : '복사하기'}
                  className='absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-base-muted bg-base-white text-xs font-medium text-base-foreground shadow-sm hover:bg-base-50 hover:shadow-md active:scale-[0.98] transition'
                >
                  <IoCopy className='w-4 h-4' />
                  <span>{copied ? '복사됨' : '복사'}</span>
                </button>
              </div>
              <div className='pt-4 flex justify-between gap-2'>
                <Button
                  size='sm'
                  color='muted'
                  onClick={() => setStep('confirm')}
                >
                  ← 뒤로가기
                </Button>
                <Button size='sm' color='primary' onClick={onClose}>
                  닫기
                </Button>
              </div>
            </>
          )}
        </Dialog.Panel>
      </div>
    </Dialog>
  );
};

export default BlogSummaryModal;
