import React, { useEffect, useState } from 'react';
import { Input } from '../atoms/Input';
import { Button, type ButtonProps } from '../atoms/Button';

interface FormRowProps {
  label: string;
  value?: string; // 초기값
  placeholder?: string;
  buttonText?: string;
  buttonColor?: ButtonProps['color'];
  buttonSize?: ButtonProps['size'];
  onButtonClick?: (currentValue: string) => void;
  disabledInput?: boolean;
}

export const FormRow: React.FC<FormRowProps> = ({
  label,
  value = '',
  placeholder,
  buttonText,
  buttonColor = 'primary',
  buttonSize = 'md',
  onButtonClick,
  disabledInput = false,
}) => {
  const [inputValue, setInputValue] = useState(value);

  // 외부 value 변경 시 내부 상태 동기화
  useEffect(() => {
    setInputValue(value);
  }, [value]);

  const handleClick = () => {
    if (onButtonClick) onButtonClick(inputValue);
  };

  return (
    <div className="w-full space-y-1">
      {/* Input 라벨 */}
      <span className="block text-sm font-medium text-gray-600 px-4">
        {label}
      </span>

      {/* Input + 버튼 */}
      <div className="flex items-center gap-2 px-4">
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={placeholder}
          disabled={disabledInput}
          id={label}
          name={label}
          label="" // 내부 Input 라벨은 제거
          className="h-[2.5rem]"
        />
        {buttonText && (
          <Button
            size={buttonSize}
            width="fit"
            color={buttonColor}
            className="h-[2.5rem] px-4 min-w-[6rem] flex items-center justify-center whitespace-nowrap leading-none"
            onClick={handleClick}
          >
            {buttonText}
          </Button>
        )}
      </div>
    </div>
  );
};
