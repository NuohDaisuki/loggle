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
    // 블록, 너비 100%, 중간둥근모서리, 흰배경,
    // 상하패딩, 왼쪽패딩, 오른쪽패딩, 작은글자, 아웃라인스타일
    'block rounded-md bg-base-white py-3 pl-2 pr-5 text-sm outline outline-1',
    error
      ? // 매우 진한 red, 연빨강 아웃라인, 포커스시 red 아웃라인
        'text-red-900 outline-red-300 focus:outline-red-600'
      : // 기본 텍스트 색상, 기본 아웃라인, 포커스시 프라이머리 아웃라인
        'text-base-foreground outline-base-muted focus:outline-primary',
    'appearance-none cursor-pointer', // 브라우저 기본 스타일 제거 & 커서 변경
    disabled
      ? // 금지 커서 표시, 연한 회색 배경, 중간 회색 텍스트, 연한회색 아웃라인
        'cursor-not-allowed bg-base-muted-30 text-base-muted outline-base-muted-30'
      : '',
    //텍스트 왼쪽정렬,
    value ? 'text-left text-xs min-w-full' : '',
  ].join(' ');

  return (
    <div>
      {/* 라벨 영역 : 라벨, 에러메시지, Optional텍스트 가로배치
      flex 자식요소 양끝분산배치 수직중앙정렬*/}
      <div className='flex justify-between items-center mb-2'>
        <label
          htmlFor={id}
          // 블록요소, 기본크기, 굵기500, 기본 텍스트 색상 작은화면 글자크기 18px
          // Select 필드라벨, 반응형 크기 조정
          className='block text-base font-medium text-base-foreground sm:text-lg'
        >
          {label}
        </label>
        {error && (
          <span className='text-sm text-red-600 sm:text-base'>{error}</span>
        )}
        {optional && (
          <span className='text-sm text-base-muted sm:text-base'>Optional</span>
        )}
      </div>

      {/* select 요소와 커스텀 화살표 아이콘을 감싸는 위치 기준 컨테이너 
      상대위치지정, 블록레벨, 너비 100%, 최소너비0*/}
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
          className={selectClasses + ' min-w-[50px] flex-shrink-0'}
        >
          {placeholder && (
            <option
              value=''
              disabled
              // 선택되지 않은 상태
              className='text-left text-base-foreground'
            >
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              className='text-left'
            >
              {option.label}
            </option>
          ))}
        </select>

        {/* 오른쪽 화살표 아이콘: pointer-events-none으로 클릭 투과 */}
        <div className='pointer-events-none absolute inset-y-0 right-0 flex items-center pr-1'>
          {/* Tailwind Heroicons의 ChevronDown SVG */}
          <svg
            className='h-3 w-3 text-primary'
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
