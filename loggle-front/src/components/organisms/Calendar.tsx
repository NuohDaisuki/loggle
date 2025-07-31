// MyShiftCalendar.tsx

import { useState, useEffect } from 'react';
// import { DutyBadgeKor } from '../atoms/DutyBadgeKor';
import { CatPawBadge } from '../atoms/CatPawBadge';
import { IoIosArrowBack, IoIosArrowForward } from 'react-icons/io';
import { Button } from '../atoms/Button';
import type { CatPawStamp } from '@/data/catPawStamp';
import { hasStampOnDate } from '@/data/catPawStamp';

const weekDays = ['일', '월', '화', '수', '목', '금', '토'] as const;

interface MyShiftCalendarProps {
  onDateSelect: (date: Date) => void;
  selectedDate: Date | null;
  dutyData: {
    year: number;
    month: number;
    prevShifts: string;
    nextShifts: string;
    shifts: string;
  } | null;
  onMonthChange?: (year: number, month: number) => void;
  catPawStamps?: CatPawStamp[];
}

const Calendar = ({
  onDateSelect,
  selectedDate: externalSelectedDate,
  dutyData,
  onMonthChange,
  catPawStamps = [],
}: MyShiftCalendarProps) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024); // lg 브레이크포인트

  // 화면 크기 변경 감지
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handlePrevMonth = async () => {
    const newDate = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() - 1
    );
    try {
      await onMonthChange?.(newDate.getFullYear(), newDate.getMonth() + 1);
      setCurrentDate(newDate);
    } catch (error) {
      console.error('Failed to fetch duty data:', error);
    }
  };

  const handleNextMonth = async () => {
    const newDate = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() + 1
    );
    try {
      await onMonthChange?.(newDate.getFullYear(), newDate.getMonth() + 1);
      setCurrentDate(newDate);
    } catch (error) {
      console.error('Failed to fetch duty data:', error);
    }
  };

  useEffect(() => {
    if (dutyData) {
      setCurrentDate(new Date(dutyData.year, dutyData.month - 1));
    }
  }, [dutyData?.year, dutyData?.month]);

  const firstDay = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    1
  );
  const lastDay = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    0
  );

  const prevMonthLastDay = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    0
  );
  const prevMonthDays = [];
  for (let i = firstDay.getDay() - 1; i >= 0; i--) {
    prevMonthDays.push(prevMonthLastDay.getDate() - i);
  }

  const nextMonthDays = [];
  for (let i = 1; i <= 6 - lastDay.getDay(); i++) {
    nextMonthDays.push(i);
  }

  const currentMonthDays = Array.from(
    { length: lastDay.getDate() },
    (_, i) => i + 1
  );

  return (
    <div className='bg-white rounded-[0.92375rem] shadow-[0_0_15px_rgba(0,0,0,0.1)] p-4 sm:p-6 h-full'>
      <div className='flex flex-col sm:flex-row items-center justify-between mb-4'>
        <div className='w-[11.25rem] hidden sm:block'>
          {/* 왼쪽 여백 공간을 위한 div */}
        </div>
        <div className='flex items-center gap-4 sm:gap-14 mb-4 sm:mb-0'>
          <button
            onClick={handlePrevMonth}
            className='text-base-muted hover:text-base-foreground'
          >
            <IoIosArrowBack className='w-6 h-6' />
          </button>
          <h2 className='text-base-foreground text-[1rem] font-semibold whitespace-nowrap'>
            {currentDate.getFullYear()}년 {currentDate.getMonth() + 1}월
          </h2>
          <button
            onClick={handleNextMonth}
            className='text-base-muted hover:text-base-foreground'
          >
            <IoIosArrowForward className='w-6 h-6' />
          </button>
        </div>
        <div className='flex gap-2 w-full sm:w-[11.25rem] justify-end sm:justify-end shrink-0'>
          <Button
            color='primary'
            size='xs'
            width='fit'
            className='whitespace-nowrap'
            //onClick={() => goToday(true)}
          >
            Today
          </Button>
        </div>
      </div>

      <div className={`${isMobile ? '' : 'flex gap-[2rem]'}`}>
        <div
          className={`bg-white rounded-[1rem] p-[0.5rem] ${
            isMobile ? 'w-full' : 'w-full'
          }`}
        >
          {/* 달력 헤더 */}
          <div className='grid grid-cols-7 mb-[0.25rem]'>
            {weekDays.map((day, index) => (
              <div
                key={day}
                className={`text-center text-[0.875rem] font-medium ${
                  index === 0
                    ? 'text-red-500'
                    : index === 6
                      ? 'text-blue-500'
                      : 'text-gray-900'
                }`}
              >
                {day}
              </div>
            ))}
          </div>

          {/* 달력 그리드 */}
          <div className='grid grid-cols-7 divide-x divide-y divide-gray-100 border border-gray-100'>
            {/* 이전 달 날짜 */}
            {prevMonthDays.map((day) => (
              <div
                key={`prev-${day}`}
                className={`
									min-h-[40px] lg:min-h-[60px] 
									p-2 lg:p-3 
									relative bg-gray-50 cursor-not-allowed
								`}
              >
                <span className='text-base-muted text-xs lg:text-sm absolute top-1 lg:top-2 left-1 lg:left-2'>
                  {day}
                </span>
              </div>
            ))}

            {/* 현재 달 날짜 */}
            {currentMonthDays.map((day) => (
              <div
                key={day}
                onClick={() => {
                  const newDate = new Date(
                    currentDate.getFullYear(),
                    currentDate.getMonth(),
                    day
                  );
                  onDateSelect(newDate);
                }}
                className={`
									min-h-[40px] lg:min-h-[60px] 
									p-2 lg:p-3 
									relative cursor-pointer hover:bg-gray-50
									${
                    externalSelectedDate &&
                    externalSelectedDate.getDate() === day &&
                    externalSelectedDate.getMonth() === currentDate.getMonth()
                      ? 'ring-2 ring-primary ring-inset'
                      : ''
                  }
								`}
              >
                <span className='text-base-foreground text-xs lg:text-sm absolute top-1 lg:top-2 left-1 lg:left-2'>
                  {day}
                </span>
                {hasStampOnDate(
                  catPawStamps,
                  new Date(
                    currentDate.getFullYear(),
                    currentDate.getMonth(),
                    day
                  )
                ) && (
                  <div className='absolute bottom-1 right-1 lg:bottom-2 lg:right-2'>
                    <div className='w-6 h-6 sm:w-7 sm:h-7 lg:w-6 lg:h-6 rounded-full bg-pink-50 flex items-center justify-center'>
                      <CatPawBadge size='xs' />
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* 다음 달 날짜 */}
            {nextMonthDays.map((day) => (
              <div
                key={`next-${day}`}
                className={`
									min-h-[40px] lg:min-h-[60px] 
									p-2 lg:p-3 
									relative bg-gray-50 cursor-not-allowed
								`}
              >
                <span className='text-base-muted text-xs lg:text-sm absolute top-1 lg:top-2 left-1 lg:left-2'>
                  {day}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 나중에 해당 일에 대한 개발일지 목록 확인용 모달로 가능 */}
      {/* {isReqModalOpen && (
        <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
          <div onClick={(e) => e.stopPropagation()}>
            <ReqShiftModal onClose={() => setIsReqModalOpen(false)} />
          </div>
        </div>
      )} */}
    </div>
  );
};

export default Calendar;
