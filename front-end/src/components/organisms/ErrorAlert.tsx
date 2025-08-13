import React from 'react';

export const ErrorAlert: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  return (
    <div className='p-4 mb-4 bg-red-100 border border-red-400 text-red-700 rounded'>
      {children}
    </div>
  );
};
