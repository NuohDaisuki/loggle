import React from 'react';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps {
  id: string;
  name: string;
  label: string;
  placeholder?: string;
  options: SelectOption[];
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  error?: string;
  disabled?: boolean;
  optional?: boolean;
}

export const Select: React.FC<SelectProps> = ({
  id,
  name,
  label,
  placeholder,
  options,
  value,
  onChange,
  error,
  disabled,
  optional,
}) => {
  const selectClasses = [
    'block w-full rounded-md bg-white py-3.5 pl-2 pr-5 text-sm outline outline-1',
    error
      ? 'text-red-900 outline-red-300 focus:outline-red-600'
      : 'text-gray-900 outline-gray-300 focus:outline-primary',
    'appearance-none cursor-pointer', // 브라우저 기본 스타일 제거 & 커서 변경
    disabled
      ? 'cursor-not-allowed bg-gray-50 text-gray-500 outline-gray-200'
      : '',
    value ? 'text-left font-bold text-primary' : '',
  ].join(' ');

  return (
    <div>
      {/* 라벨 영역 */}
      <div className='flex justify-between items-center'>
        <label
          htmlFor={id}
          className='block text-base font-medium text-gray-900 sm:text-lg'
        >
          {label}
        </label>
        {error && (
          <span className='text-sm text-red-600 sm:text-base'>{error}</span>
        )}
        {optional && (
          <span className='text-sm text-gray-500 sm:text-base'>Optional</span>
        )}
      </div>

      {/* select와 커스텀 화살표 아이콘 감싸는 영역 */}
      <div className='relative block w-full min-w-0'>
        <select
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          disabled={disabled}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={
            error
              ? `${id}-error`
              : placeholder
                ? `${id}-description`
                : optional
                  ? `${id}-optional`
                  : undefined
          }
          className={selectClasses + 'min-w-[50px] flex-shrink-0'}
        >
          {placeholder && (
            <option
              value=''
              disabled
              className='text-left font-normal text-gray-900'
            >
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              className='text-left font-bold'
            >
              {option.label}
            </option>
          ))}
        </select>

        {/* 오른쪽 화살표 아이콘: pointer-events-none으로 클릭 투과 */}
        <div className='pointer-events-none absolute inset-y-0 right-0 flex items-center pr-1'>
          {/* Tailwind Heroicons의 ChevronDown SVG */}
          <svg
            className='h-3 w-3 text-yellow-600'
            xmlns='http://www.w3.org/2000/svg'
            fill='none'
            viewBox='0 0 24 24'
            stroke='currentColor'
            aria-hidden='true'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M19 9l-7 7-7-7'
            />
          </svg>
        </div>
      </div>
    </div>
  );
};
