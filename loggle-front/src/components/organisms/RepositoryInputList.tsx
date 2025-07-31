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
    <div className='mt-4 w-full max-w-full'>
      <label className='block mb-2 text-gray-900'>레포지토리 주소</label>
      {repositories.map((repo, idx) => (
        <div key={idx} className='flex gap-1.5 mb-5 items-center w-full'>
          <Input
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

          <Select
            id={`repo-type-${idx}`}
            name={`repo-type-${idx}`}
            label='타입'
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

          {repositories.length > 1 && (
            <button
              type='button'
              aria-label='레포지토리 삭제'
              onClick={() => removeRepository(idx)}
              className='text-red-500 hover:text-red-700 flex items-center justify-center text-2xl w-8 h-8 px-2 rounded-full transition-colors duration-200'
            >
              ×
            </button>
          )}
        </div>
      ))}

      <button
        type='button'
        onClick={addRepository}
        className='text-primary underline mt-2'
      >
        레포지토리 추가
      </button>

      {error && <ErrorMessage>{error}</ErrorMessage>}
    </div>
  );
};
