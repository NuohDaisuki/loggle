import { useState } from 'react';
import { Dialog } from '@headlessui/react';
import { Button } from '@/components/atoms/Button';
import type { DevlogsGetItem } from '@/types/devlog';
import { projectService } from '@/services/projectService'; // postMarkdown가 여기 있다고 가정
import type { ProjectMarkdownResponse } from '@/types/project';
import { useEffect } from 'react';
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

  useEffect(() => {
    if (!isOpen) {
      setStep('select');
      setSelectedIds([]);
      setMarkdown('');
      setIsGenerating(false);
    }
  }, [isOpen]);

  const selectedLogs = devlogs.filter((log) =>
    selectedIds.includes(log.devlogId)
  );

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
        setMarkdown(response.data.content); // 마크다운 본문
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
              <p className='text-sm text-gray-600 mb-2'>
                개발일지를 선택해주세요.
              </p>
              <div className='max-h-64 overflow-y-auto space-y-2'>
                {devlogs.map((log) => (
                  <label
                    key={log.devlogId}
                    className='flex items-center gap-2 cursor-pointer'
                  >
                    <input
                      type='checkbox'
                      checked={selectedIds.includes(log.devlogId)}
                      onChange={() => handleToggle(log.devlogId)}
                    />
                    <span className='text-sm text-gray-700'>{log.title}</span>
                  </label>
                ))}
              </div>
              <div className='pt-4 flex justify-end gap-2'>
                <Button size='sm' color='muted' onClick={onClose}>
                  닫기
                </Button>
                <Button
                  size='sm'
                  color='primary'
                  onClick={handleNextStep}
                  disabled={selectedIds.length === 0}
                >
                  다음
                </Button>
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
            <div className='text-center text-gray-500 py-12'>
              마크다운 요약을 생성 중입니다...
            </div>
          )}

          {/* STEP 4: 요약 결과 */}
          {step === 'summary' && (
            <>
              <p className='text-sm text-gray-600'>
                아래 마크다운 내용을 복사해서 블로그에 붙여넣으세요.
              </p>
              <div className='relative'>
                <div className='bg-gray-50 p-4 rounded-lg max-h-64 overflow-y-auto text-sm text-gray-800 whitespace-pre-wrap'>
                  {markdown}
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(markdown).then(() => {
                      toast.success('마크다운 내용이 복사되었습니다!');
                    });
                  }}
                  className='absolute top-2 right-2 text-xs text-primary underline'
                >
                  복사하기
                </button>
              </div>
              <div className='pt-4 flex justify-between gap-2'>
                <Button
                  size='sm'
                  color='muted'
                  onClick={() => setStep('confirm')}
                >
                  ← 다시 확인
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
