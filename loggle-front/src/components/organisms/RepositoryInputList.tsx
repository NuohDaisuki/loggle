import React from 'react';
import { Input } from '@/components/atoms/Input';
import { Select } from '@/components/atoms/Select';
import { ErrorMessage } from '@/components/atoms/ErrorMessage';

interface Repository {
  url: string;
  type: 'github' | 'gitlab';
}

interface Props {
  repositories: Repository[];
  onChange: (updated: Repository[]) => void;
  error?: string;
}

export const RepositoryInputList: React.FC<Props> = ({
  repositories,
  onChange,
  error,
}) => {
  // 레포 추가
  const addRepository = () => {
    onChange([...repositories, { url: '', type: 'github' }]);
  };

  // 레포 삭제
  const removeRepository = (index: number) => {
    const copy = [...repositories];
    copy.splice(index, 1);
    onChange(copy);
  };

  // 레포 항목 변경
  const updateRepository = (index: number, repo: Repository) => {
    const copy = [...repositories];
    copy[index] = repo;
    onChange(copy);
  };

  return (
    // 위쪽마진 16px, 너비 100%, 최대너비 100%
    <div className='mt-4 w-full max-w-full'>
      {/* 섹션라벨
      블록라벨, 오른쪽 마진 8px, 매우진한회색 */}
      <label className='block mb-2 text-base-foreground'>레포지토리 주소</label>
      {repositories.map((repo, idx) => (
        //Input, Select, delete버튼 배치 컨테이너
        // 각 레포 항목 flex, 자식요소 간격 6px, 오른쪽 마진 20px, 수직 중앙 정렬, 너비 100%
        <div key={idx} className='flex gap-1.5 mb-5 items-center w-full'>
          {/* 아톰에서 className 변경 필요 */}
          <Select
            id={`repo-type-${idx}`}
            name={`repo-type-${idx}`}
            label='선택'
            value={repo.type}
            options={[
              { value: 'github', label: 'GitHub' },
              { value: 'gitlab', label: 'GitLab' },
            ]}
            onChange={(e) =>
              updateRepository(idx, {
                ...repo,
                type: e.target.value as 'github' | 'gitlab',
              })
            }
          />
          <Input
            // flex 컨테이너 남은공간 모두 차지, 최대 너비 제한 해제, 최소 너비 0
            className='flex-grow max-w-none min-w-0'
            id={`repo-url-${idx}`}
            name={`repo-url-${idx}`}
            label={`${idx + 1}.`}
            placeholder='https://github.com/your/repo'
            value={repo.url}
            onChange={(e) =>
              updateRepository(idx, {
                ...repo,
                url: e.target.value,
              })
            }
            required
          />

          {repositories.length > 1 && (
            <button
              type='button'
              aria-label='레포지토리 삭제'
              onClick={() => removeRepository(idx)}
              // 기본상태 검정, 호버시 레드, flex 수직중앙, 수평중앙 정렬
              // 글자크기, 너비, 높이, 좌우패딩, 원형모서리, 색상애니적용, 애니지속시간ms
              className='text-base-foreground hover:text-red-500 
              flex items-end justify-center cursor-pointer text-3xl w-8 h-15
              px-2 rounded-full transition-colors duration-150'
            >
              ×
            </button>
          )}
        </div>
      ))}

      <button
        type='button'
        onClick={addRepository}
        // 프라이머리컬러, 텍스트밑줄, 위쪽마진8px
        className='text-primary underline mt-2'
      >
        레포지토리 추가
      </button>

      {error && <ErrorMessage>{error}</ErrorMessage>}
    </div>
  );
};
