// organisms/ConfirmModal.tsx

import React, { useEffect, useRef } from 'react';
import { Button } from '../atoms/Button';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmColor?: 'primary' | 'muted' | 'secondary' | 'tertiary';
  confirmHoverColor?: 'red' | 'blue' | 'green';
  children?: React.ReactNode; 
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = '확인',
  cancelText = '취소',
  confirmColor = 'primary',
  confirmHoverColor,
  children
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const confirmButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    // 1. body 스크롤 방지
    const originalStyle = window.getComputedStyle(document.body).overflow;
    document.body.style.overflow = 'hidden';

    // 2. 초기 포커스 설정 (확인 버튼에 포커스)
    setTimeout(() => {
      confirmButtonRef.current?.focus();
    }, 0);

    // 3. 키보드 이벤트 처리 (ESC + 포커스 트랩)
    const handleKeyDown = (e: KeyboardEvent) => {
      // ESC 키로 모달 닫기
      if (e.key === 'Escape') {
        onClose();
        return;
      }

      // Tab 키 포커스 트랩
      if (e.key === 'Tab') {
        const modalNode = modalRef.current;
        if (!modalNode) return;

        const focusableElements = Array.from(
          modalNode.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          )
        ) as HTMLElement[];

        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
          // Shift + Tab (역방향)
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          // Tab (정방향)
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    // 4. 정리 함수
    return () => {
      document.body.style.overflow = originalStyle;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className='fixed inset-0 z-50 flex items-center justify-center bg-gray bg-opacity-50'
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={modalRef}
        className='bg-base-white rounded-xl shadow-lg w-[20rem] max-w-[90vw] mx-4'
        onClick={(e) => e.stopPropagation()}
        role='dialog'
        aria-modal='true'
        aria-labelledby={title ? 'modal-title' : undefined}
        aria-describedby='modal-message'
      >
        {/* 헤더 (title이 있을 때만) */}
        {title && (
          <div className='flex justify-between items-center px-6 py-4 border-b border-base-muted'>
            <h2
              id='modal-title'
              className='text-lg font-semibold text-base-foreground'
            >
              {title}
            </h2>
            <button
              ref={closeButtonRef}
              onClick={onClose}
              className='text-base-muted hover:text-base-foreground text-xl leading-none p-1 rounded-full hover:bg-base-muted-30 transition-colors'
              aria-label='모달 닫기'
            >
              ×
            </button>
          </div>
        )}

        {/* X 버튼 (title이 없을 때) */}
        {!title && (
          <div className='flex justify-end px-4 pt-4'>
            <button
              ref={closeButtonRef}
              onClick={onClose}
              className='text-base-muted hover:text-base-foreground text-xl leading-none p-1 rounded-full hover:bg-base-muted-30 transition-colors'
              aria-label='모달 닫기'
            >
              ×
            </button>
          </div>
        )}

        {/* 내용 */}
        <div className={`px-6 ${title ? 'py-6' : 'pb-6 pt-2'}`}>
          <p
            id='modal-message'
            className='text-base-foreground text-center leading-relaxed'
          >
            {message}
          </p>
          {/* ✅ children 렌더링 */}
          {children && <div className="mt-4 flex justify-center">{children}</div>}
        </div>

        {/* 버튼 영역 */}
        <div className='flex justify-center gap-3 px-6 pb-6'>
          <Button size='sm' width='fit' color='muted' onClick={onClose}>
            {cancelText}
          </Button>
          <Button
            ref={confirmButtonRef}
            size='sm'
            width='fit'
            color={confirmColor}
            onClick={handleConfirm}
            className={confirmHoverColor === 'red' ? 'hover:bg-red-500 hover:text-white' : ''}
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
