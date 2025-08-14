import React, { useState, useEffect } from 'react';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import type { RetroProjectListItem } from '@/types/retroProject';

interface RetroProjectEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: { title: string; devlogProjectId?: number }) => void;
  project: RetroProjectListItem | null;
  loading?: boolean;
}

const RetroProjectEditModal: React.FC<RetroProjectEditModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  project,
  loading = false,
}) => {
  const [title, setTitle] = useState('');
  const [devlogProjectId, setDevlogProjectId] = useState<number | undefined>();

  useEffect(() => {
    if (project) {
      setTitle(project.title);
      // devlogProjectId는 개인 프로젝트에서만 사용되므로 필요시 추가
    }
  }, [project]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const data: { title: string; devlogProjectId?: number } = { title: title.trim() };
    if (devlogProjectId) {
      data.devlogProjectId = devlogProjectId;
    }

    onConfirm(data);
  };

  if (!isOpen || !project) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md mx-4">
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            프로젝트 수정
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl leading-none p-1 rounded-full hover:bg-gray-100 transition-colors"
            aria-label="모달 닫기"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-6">
          <div className="space-y-4">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                프로젝트 제목
              </label>
              <Input
                id="title"
                name="title"
                label="프로젝트 제목"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="프로젝트 제목을 입력하세요"
                required
                disabled={loading}
              />
            </div>

            {/* 개인 프로젝트인 경우 개발일지 프로젝트 선택 */}
            {!project.isTeam && (
              <div>
                <label htmlFor="devlogProjectId" className="block text-sm font-medium text-gray-700 mb-2">
                  개발일지 프로젝트 ID
                </label>
                <Input
                  id="devlogProjectId"
                  name="devlogProjectId"
                  label="개발일지 프로젝트 ID"
                  type="text"
                  value={devlogProjectId ? String(devlogProjectId) : ''}
                  onChange={(e) => setDevlogProjectId(e.target.value ? parseInt(e.target.value) : undefined)}
                  placeholder="개발일지 프로젝트 ID를 입력하세요"
                  disabled={loading}
                />
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <Button
              type="button"
              size="sm"
              color="muted"
              onClick={onClose}
              disabled={loading}
            >
              취소
            </Button>
            <Button
              type="submit"
              size="sm"
              color="primary"
              disabled={loading || !title.trim()}
            >
              {loading ? '수정 중...' : '수정'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RetroProjectEditModal;
