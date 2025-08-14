import React, { useState, useEffect } from 'react';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { Select } from '@/components/atoms/Select';
import type { RetroFolder } from '@/types/retro';

interface RetroFolderEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: { title: string; description?: string; template?: string }) => void;
  folder: RetroFolder | null;
  loading?: boolean;
}

const RetroFolderEditModal: React.FC<RetroFolderEditModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  folder,
  loading = false,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [template, setTemplate] = useState<string>('');

  useEffect(() => {
    if (folder) {
      setTitle(folder.title);
      setDescription(folder.description || '');
      // template은 RetroFolder 타입에 없으므로 필요시 추가
    }
  }, [folder]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const data: { title: string; description?: string; template?: string } = { 
      title: title.trim() 
    };
    
    if (description.trim()) {
      data.description = description.trim();
    }
    
    if (template) {
      data.template = template;
    }

    onConfirm(data);
  };

  if (!isOpen || !folder) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md mx-4">
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            폴더 수정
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
                폴더 제목
              </label>
              <Input
                id="title"
                name="title"
                label="폴더 제목"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="폴더 제목을 입력하세요"
                required
                disabled={loading}
              />
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                설명 (선택사항)
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="폴더에 대한 설명을 입력하세요"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                rows={3}
                disabled={loading}
              />
            </div>

            <div>
              <label htmlFor="template" className="block text-sm font-medium text-gray-700 mb-2">
                템플릿 (선택사항)
              </label>
                             <Select
                 id="template"
                 name="template"
                 label="템플릿"
                 value={template}
                 onChange={(e) => setTemplate(e.target.value)}
                 disabled={loading}
                 options={[
                   { value: '', label: '템플릿 선택' },
                   { value: 'kpt', label: 'KPT (Keep, Problem, Try)' },
                   { value: 'til', label: 'TIL (Today I Learned)' },
                   { value: 'css', label: 'CSS (Continue, Stop, Start)' },
                   { value: 'none', label: '자유 형식' }
                 ]}
               />
            </div>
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

export default RetroFolderEditModal;
