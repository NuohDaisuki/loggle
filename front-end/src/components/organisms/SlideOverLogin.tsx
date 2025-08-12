import React, { useEffect } from 'react';
import LoginForm from './LoginForm';

interface SlideOverLoginProps {
  open: boolean;
  onClose: () => void;
}

const SlideOverLogin: React.FC<SlideOverLoginProps> = ({ open, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  return (
    <div
      className={`fixed inset-0 z-50 ${open ? 'pointer-events-auto' : 'pointer-events-none'}`}
      aria-hidden={!open}
    >
      {/* Backdrop */}
      <div
        className={`absolute inset-0 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'} bg-black/30`}
        onClick={onClose}
      />

      {/* Panel */}
      <div className='absolute inset-y-0 left-0 flex'>
        <div
          className={`h-full transition-transform duration-500 ease-out ${open ? 'translate-x-0' : '-translate-x-full'}`}
        >
          <div className='h-full flex items-center'>
            <div className='m-4 lg:m-8'>
              <div className='bg-white/55 backdrop-blur-xl rounded-3xl shadow-2xl box-border min-h-[calc(100vh-2rem)] max-h-[calc(100vh-2rem)] lg:min-h-[calc(100vh-4rem)] lg:max-h-[calc(100vh-4rem)] overflow-auto w-[min(92vw,26rem)] lg:w-[min(36vw,32rem)] p-5 lg:p-8'>
                <div className='flex justify-end'>
                  <button
                    aria-label='Close'
                    className='rounded-md p-2 hover:bg-white/60'
                    onClick={onClose}
                  >
                    <span className='text-xl'>×</span>
                  </button>
                </div>
                <div className='flex justify-center'>
                  <LoginForm />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SlideOverLogin;
