import React, { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/atoms/Button';
import { IoClose } from 'react-icons/io5';
import type { devlogCommitGetItem } from '@/types/devlog';
import useDevlogStore from '@/store/useDevlogStore';
import { FadeLoader} from 'react-spinners';

interface CommitSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  commits: devlogCommitGetItem[];
  isLoading?: boolean;
  onConfirm: (selectedCommitHashes: string[]) => void;
}

const CommitSelectModal: React.FC<CommitSelectModalProps> = ({
  isOpen,
  onClose,
  commits,
  isLoading = false,
  onConfirm,
}) => {
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [keyword, setKeyword] = useState('');
  const { setSelectedCommitHashes } = useDevlogStore();

  useEffect(() => {
    if (!isOpen) {
      setSelected({});
      setKeyword('');
    }
  }, [isOpen]);

  const filteredCommits = useMemo(() => {
    if (!keyword.trim()) return commits;
    const lower = keyword.toLowerCase();
    return commits.filter(
      (c) =>
        c.message.toLowerCase().includes(lower) ||
        c.commitHash.toLowerCase().includes(lower) ||
        c.repositoryName.toLowerCase().includes(lower)
    );
  }, [keyword, commits]);

  const selectedCount = useMemo(
    () => Object.values(selected).filter(Boolean).length,
    [selected]
  );

  const allVisibleSelected =
    filteredCommits.length > 0 &&
    filteredCommits.every((c) => selected[c.commitHash]);

  const toggleAllVisible = () => {
    const next: Record<string, boolean> = { ...selected };
    if (allVisibleSelected) {
      filteredCommits.forEach((c) => {
        delete next[c.commitHash];
      });
    } else {
      filteredCommits.forEach((c) => {
        next[c.commitHash] = true;
      });
    }
    setSelected(next);
  };

  const handleConfirm = () => {
    const hashes = Object.entries(selected)
      .filter(([, v]) => v)
      .map(([k]) => k);
    setSelectedCommitHashes(hashes);
    onConfirm(hashes);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      <div className="relative z-10 w-[min(900px,95vw)] max-h-[85vh] bg-base-white rounded-xl shadow-xl border border-base-muted flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <div>
            <h3 className="text-lg font-semibold text-base-foreground">커밋 선택</h3>
            <p className="text-xs text-base-muted mt-1">요약에 사용할 커밋을 선택하세요. 커밋 목록은 48시간 이내의 커밋만 표시됩니다.</p>
            <p className="text-xs text-base-muted mt-1">이미 사용했던 커밋도 다시 선택할 수 있어요.</p>
          </div>
          <button onClick={onClose} aria-label="닫기" className="hover:opacity-70">
            <IoClose className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-3 gap-3 grid grid-cols-1 md:grid-cols-3 items-center border-b">
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="메시지, 해시, 저장소명으로 검색"
            className="px-3 py-2 border border-base-muted rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-20 focus:border-primary text-sm md:col-span-2"
          />
          <div className="flex items-center gap-2 md:justify-end">
            <Button size="sm" color="muted" onClick={() => setSelected({})}>
              선택 해제
            </Button>
            <Button size="sm" color="primary" onClick={toggleAllVisible}>
              {allVisibleSelected ? '현재 목록 전체 해제' : '현재 목록 전체 선택'}
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          {isLoading ? (
            <div className="p-6 flex items-center justify-center gap-3 text-base-muted">
              <FadeLoader color="#fdd554" height={8} width={8} radius={8} />
              <div>커밋 목록을 불러오는 중...</div>
            </div>
          ) : filteredCommits.length === 0 ? (
            <div className="p-6 text-center text-base-muted">48시간 이내의 커밋이 없습니다.</div>
          ) : (
            <ul className="divide-y">
              {filteredCommits.map((c) => (
                <li key={c.commitHash} className="flex items-start gap-3 px-6 py-4">
                  <input
                    id={`chk-${c.commitHash}`}
                    type="checkbox"
                    checked={!!selected[c.commitHash]}
                    onChange={(e) =>
                      setSelected((prev) => ({ ...prev, [c.commitHash]: e.target.checked }))
                    }
                    className="mt-1"
                  />
                  <label htmlFor={`chk-${c.commitHash}`} className="flex-1 cursor-pointer">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-base-foreground">{c.repositoryName}</span>
                      <span className="text-xs text-base-muted">{new Date(c.commitDate).toLocaleString()}</span>
                      <span className="text-xs text-base-muted">변경 {c.changedFilesCount}개</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-base-muted-30 text-base-muted border border-base-muted">
                        {c.commitHash.slice(0, 10)}
                      </span>
                      {/* {c.used && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-orange-100 text-orange-600 border border-orange-200 font-medium">
                          사용됨
                        </span>
                      )} */}
                    </div>
                    <p className="text-sm text-base-foreground mt-1 leading-relaxed">{c.message}</p>
                    {/* <p className={`text-sm mt-1 leading-relaxed ${c.used ? 'text-base-muted' : 'text-base-foreground'}`}>
                      {c.message}
                    </p> */}
                  </label>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between px-6 py-4 border-t bg-base-white">
          <span className="text-sm text-base-muted">선택된 커밋: {selectedCount}개</span>
          <div className="flex items-center gap-2">
            <Button size="md" color="muted" onClick={onClose}>
              취소
            </Button>
            <Button size="md" color="primary" onClick={handleConfirm} disabled={selectedCount === 0}>
              선택한 커밋으로 생성하기
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommitSelectModal;


