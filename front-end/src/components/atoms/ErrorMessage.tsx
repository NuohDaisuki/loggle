import React from 'react';
import { HiExclamationCircle } from 'react-icons/hi2';

//간단히 에러 메시지를 빨간색 텍스트로 보여주는 컴포넌트
//npm install react-icons --save

interface ErrorMessageProps {
  children: React.ReactNode;
  id?: string;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({ children, id }) => {
  if (!children) return null;
  return (
    <p
      id={id}
      className='mt-2 flex items-center text-sm text-red-600 sm:text-base'
      role='alert'
    >
      <HiExclamationCircle
        className='mr-1 w-5 h-5 flex-shrink-0'
        aria-hidden='true'
      />
      {children}
    </p>
  );
};
