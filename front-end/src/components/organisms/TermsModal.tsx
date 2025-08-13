// organisms/TermsModal.tsx

import React, { useEffect, useRef } from 'react';
import { Button } from '../atoms/Button';
import { IoDocumentText, IoClose } from 'react-icons/io5';

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TermsModal: React.FC<TermsModalProps> = ({ isOpen, onClose }) => {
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
            <IoDocumentText className='w-5 h-5 text-primary' />
            이용약관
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
              <h3 className='font-semibold text-base mb-2'>제1조 (목적)</h3>
              <p className='text-base-muted'>
                본 약관은 로글(이하 "회사")이 제공하는 개발일지 서비스(이하 "서비스")의 이용과 관련하여 
                회사와 회원과의 권리, 의무 및 책임사항, 기타 필요한 사항을 규정함을 목적으로 합니다.
              </p>
            </div>

            <div>
              <h3 className='font-semibold text-base mb-2'>제2조 (정의)</h3>
              <p className='text-base-muted'>
                1. "서비스"라 함은 회사가 제공하는 개발일지 작성, 관리, 공유 등의 서비스를 의미합니다.<br/>
                2. "회원"이라 함은 회사의 서비스에 접속하여 본 약관에 따라 회사와 이용계약을 체결하고 
                회사가 제공하는 서비스를 이용하는 고객을 의미합니다.
              </p>
            </div>

            <div>
              <h3 className='font-semibold text-base mb-2'>제3조 (약관의 효력 및 변경)</h3>
              <p className='text-base-muted'>
                1. 본 약관은 서비스 이용을 신청한 회원에게 공지함으로써 효력이 발생합니다.<br/>
                2. 회사는 필요한 경우 관련법령을 위배하지 않는 범위에서 본 약관을 변경할 수 있습니다.
              </p>
            </div>

            <div>
              <h3 className='font-semibold text-base mb-2'>제4조 (서비스의 제공)</h3>
              <p className='text-base-muted'>
                1. 회사는 회원에게 아래와 같은 서비스를 제공합니다.<br/>
                - 개발일지 작성 및 관리 서비스<br/>
                - 프로젝트 관리 서비스<br/>
                - 개발 커뮤니티 서비스<br/>
                2. 서비스는 연중무휴, 1일 24시간 제공함을 원칙으로 합니다.
              </p>
            </div>

            <div>
              <h3 className='font-semibold text-base mb-2'>제5조 (서비스 이용)</h3>
              <p className='text-base-muted'>
                1. 회원은 회사의 서비스를 자유롭게 이용할 수 있습니다.<br/>
                2. 회원은 서비스 이용 시 관련법령 및 본 약관을 준수해야 합니다.
              </p>
            </div>

            <div>
              <h3 className='font-semibold text-base mb-2'>제6조 (회원의 의무)</h3>
              <p className='text-base-muted'>
                1. 회원은 다음 행위를 하여서는 안 됩니다.<br/>
                - 서비스의 정상적인 운영을 방해하는 행위<br/>
                - 다른 회원의 개인정보를 수집, 저장, 공개하는 행위<br/>
                - 서비스를 통해 얻은 정보를 회사의 사전 승낙 없이 복제, 유통하는 행위
              </p>
            </div>

            <div>
              <h3 className='font-semibold text-base mb-2'>제7조 (서비스 중단)</h3>
              <p className='text-base-muted'>
                회사는 컴퓨터 등 정보통신설비의 점검, 보수, 교체, 고장, 통신두절 등의 사유가 발생한 경우에는 
                서비스의 제공을 일시적으로 중단할 수 있습니다.
              </p>
            </div>

            <div>
              <h3 className='font-semibold text-base mb-2'>제8조 (면책조항)</h3>
              <p className='text-base-muted'>
                회사는 천재지변 또는 이에 준하는 불가항력으로 인하여 서비스를 제공할 수 없는 경우에는 
                서비스 제공에 관한 책임이 면제됩니다.
              </p>
            </div>

            <div>
              <h3 className='font-semibold text-base mb-2'>제9조 (분쟁해결)</h3>
              <p className='text-base-muted'>
                회사와 회원 간에 발생한 분쟁에 대해는 회사와 회원이 합의하여 해결하며, 
                합의가 이루어지지 않을 경우 회사의 주소지 관할법원에 제소합니다.
              </p>
            </div>

            <div>
              <h3 className='font-semibold text-base mb-2'>부칙</h3>
              <p className='text-base-muted'>
                본 약관은 2025년 8월 11일부터 시행합니다.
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

export default TermsModal;
