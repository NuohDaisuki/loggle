// organisms/PrivacyModal.tsx

import React, { useEffect, useRef } from 'react';
import { Button } from '../atoms/Button';
import { IoShieldCheckmark, IoClose } from 'react-icons/io5';

interface PrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PrivacyModal: React.FC<PrivacyModalProps> = ({ isOpen, onClose }) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    // 1. body 스크롤 방지
    const originalStyle = window.getComputedStyle(document.body).overflow;
    document.body.style.overflow = 'hidden';

    // 2. 초기 포커스 설정 (닫기 버튼에 포커스)
    setTimeout(() => {
      closeButtonRef.current?.focus();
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
        className='bg-base-white rounded-xl shadow-lg w-[32rem] max-w-[90vw] max-h-[80vh] mx-4 flex flex-col'
        onClick={(e) => e.stopPropagation()}
        role='dialog'
        aria-modal='true'
        aria-labelledby='modal-title'
      >
        {/* 헤더 */}
        <div className='flex justify-between items-center px-6 py-4 border-b border-base-muted flex-shrink-0'>
          <h2
            id='modal-title'
            className='text-lg font-semibold text-base-foreground flex items-center gap-2'
          >
            <IoShieldCheckmark className='w-5 h-5 text-primary' />
            개인정보처리방침
          </h2>
          <button
            ref={closeButtonRef}
            onClick={onClose}
            className='text-base-muted hover:text-base-foreground text-xl leading-none p-1 rounded-full hover:bg-base-muted-30 transition-colors'
            aria-label='모달 닫기'
          >
            <IoClose className='w-5 h-5' />
          </button>
        </div>

        {/* 내용 */}
        <div className='px-6 py-4 flex-1 overflow-y-auto'>
          <div className='space-y-4 text-sm text-base-foreground leading-relaxed'>
            <div>
              <h3 className='font-semibold text-base mb-2'>1. 개인정보의 처리 목적</h3>
              <p className='text-base-muted'>
                로글은 다음의 목적을 위하여 개인정보를 처리하고 있으며, 
                다음의 목적 이외의 용도로는 이용하지 않습니다.<br/><br/>
                • 회원 가입 및 관리<br/>
                • 서비스 제공 및 운영<br/>
                • 고객 상담 및 문의 응대<br/>
                • 서비스 개선 및 신규 서비스 개발
              </p>
            </div>

            <div>
              <h3 className='font-semibold text-base mb-2'>2. 개인정보의 처리 및 보유기간</h3>
              <p className='text-base-muted'>
                회사는 법령에 따른 개인정보 보유·이용기간 또는 정보주체로부터 개인정보를 수집 시에 동의받은 
                개인정보 보유·이용기간 내에서 개인정보를 처리·보유합니다.<br/><br/>
                • 회원 탈퇴 시까지 (단, 관계법령에 따라 보존이 필요한 경우 해당 기간까지)<br/>
              </p>
            </div>

            <div>
              <h3 className='font-semibold text-base mb-2'>3. 개인정보의 제3자 제공</h3>
              <p className='text-base-muted'>
                회사는 정보주체의 개인정보를 제1조(개인정보의 처리 목적)에서 명시한 범위 내에서만 처리하며, 
                정보주체의 동의, 법률의 특별한 규정 등 개인정보보호법 제17조 및 제18조에 해당하는 경우에만 
                개인정보를 제3자에게 제공합니다.
              </p>
            </div>

            <div>
              <h3 className='font-semibold text-base mb-2'>4. 정보주체의 권리·의무 및 행사방법</h3>
              <p className='text-base-muted'>
                정보주체는 회사에 대해 언제든지 개인정보 열람·정정·삭제·처리정지 요구 등의 권리를 행사할 수 있습니다.<br/><br/>
                • 개인정보 열람요구<br/>
                • 오류 등이 있을 경우 정정 요구<br/>
                • 삭제요구<br/>
                • 처리정지 요구
              </p>
            </div>

            <div>
              <h3 className='font-semibold text-base mb-2'>5. 개인정보의 안전성 확보 조치</h3>
              <p className='text-base-muted'>
                회사는 개인정보보호법 제29조에 따라 다음과 같은 안전성 확보 조치를 취하고 있습니다.<br/><br/>
                • 개인정보의 암호화<br/>
                • 해킹 등에 대비한 기술적 대책<br/>
                • 개인정보에 대한 접근 제한<br/>
                • 개인정보를 안전하게 저장·전송할 수 있는 암호화 기술 적용
              </p>
            </div>

            <div>
              <h3 className='font-semibold text-base mb-2'>6. 개인정보 처리방침 변경</h3>
              <p className='text-base-muted'>
                이 개인정보처리방침은 시행일로부터 적용되며, 법령 및 방침에 따른 변경내용의 추가, 삭제 및 정정이 있는 경우에는 
                변경사항의 시행 7일 전부터 공지사항을 통하여 고지할 것입니다.
              </p>
            </div>

            <div>
              <h3 className='font-semibold text-base mb-2'>7. 개인정보의 열람청구</h3>
              <p className='text-base-muted'>
                정보주체는 개인정보보호법 제35조에 따른 개인정보의 열람청구를 아래의 부서에 할 수 있습니다. 
                회사는 정보주체의 개인정보 열람청구가 신속하게 처리되도록 노력하겠습니다.<br/><br/>
                • 개인정보 열람청구 접수·처리 부서<br/>
                - 부서명: 로글 개발팀<br/>
                - 담당자: 김나영<br/>
                - 이메일: ssafynyoung@gmail.com
              </p>
            </div>

            <div>
              <h3 className='font-semibold text-base mb-2'>시행일자</h3>
              <p className='text-base-muted'>
                본 방침은 2025년 8월 11일부터 시행됩니다.
              </p>
            </div>
          </div>
        </div>

        {/* 버튼 영역 */}
        <div className='flex justify-center px-6 pb-6 flex-shrink-0'>
          <Button size='md' width='fit' color='primary' onClick={onClose}>
            확인
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PrivacyModal;
