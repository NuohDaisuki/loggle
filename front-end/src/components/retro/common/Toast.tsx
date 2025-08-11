import React, { useEffect } from 'react';
import { IoClose } from 'react-icons/io5';

interface ToastProps {
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
  const colors = {
    success: 'bg-green-50 border-green-200 text-green-700',
    error: 'bg-red-50 border-red-200 text-red-700',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-700',
    info: 'bg-blue-50 border-blue-200 text-blue-700',
  };

  const icons = {
    success: '✅',
    error: '❌',
    warning: '⚠️',
    info: 'ℹ️',
  };

  useEffect(() => {
    const timer = setTimeout(() => onClose(), 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      className={`fixed top-4 right-4 ${colors[type]} border px-4 py-3 rounded-lg shadow-lg z-50 max-w-sm`}
    >
      <div className='flex items-center'>
        <span className='mr-3'>{icons[type]}</span>
        <div className='flex-1'>
          <p className='text-sm'>{message}</p>
        </div>
        <button onClick={onClose} className='ml-4 hover:opacity-70'>
          <IoClose className='w-4 h-4' />
        </button>
      </div>
    </div>
  );
};
