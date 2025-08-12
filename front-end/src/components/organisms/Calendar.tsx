import { useState, useEffect } from 'react';
import { CatPawBadge } from '../atoms/CatPawBadge';
import { IoIosArrowBack, IoIosArrowForward } from 'react-icons/io';
import type { CatPawStamp } from '@/data/catPawStamp';
import { hasStampOnDate } from '@/data/catPawStamp';

const weekDays = ['일', '월', '화', '수', '목', '금', '토'] as const;

interface MyShiftCalendarProps {
  onDateSelect: (date: Date) => void;
  selectedDate: Date | null;
  data: {
    year: number;
    month: number;
  } | null;
  onMonthChange?: (year: number, month: number) => void;
  catPawStamps?: CatPawStamp[];
}

/* ---------- 결정적(날짜 기반) 랜덤 유틸: 더 좋은 PRNG ---------- */
// 날짜 -> 정수 시드
const seedFromYMD = (y: number, m: number, d: number) => {
  // 서로소 큰 소수들로 섞기 (월은 1부터)
  return (y * 73856093) ^ ((m + 1) * 19349663) ^ (d * 83492791);
};

// Mulberry32 PRNG
const mulberry32 = (a: number) => {
  return () => {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296; // 0..1
  };
};

// [min, max] 매핑
const between = (r: number, min: number, max: number) => min + r * (max - min);

const Calendar = ({
  onDateSelect,
  selectedDate: externalSelectedDate,
  data,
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
    } catch {}
  };

  const handleNextMonth = async () => {
    const newDate = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() + 1
    );
    try {
      await onMonthChange?.(newDate.getFullYear(), newDate.getMonth() + 1);
      setCurrentDate(newDate);
    } catch {}
  };

  const goToday = async () => {
    const now = new Date();
    try {
      await onMonthChange?.(now.getFullYear(), now.getMonth() + 1);
      setCurrentDate(now);
    } catch {}
  };

  useEffect(() => {
    if (data) {
      setCurrentDate(new Date(data.year, data.month - 1));
    }
  }, [data?.year, data?.month]);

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
  const prevMonthDays: number[] = [];
  for (let i = firstDay.getDay() - 1; i >= 0; i--) {
    prevMonthDays.push(prevMonthLastDay.getDate() - i);
  }

  const nextMonthDays: number[] = [];
  for (let i = 1; i <= 6 - lastDay.getDay(); i++) {
    nextMonthDays.push(i);
  }

  const currentMonthDays = Array.from(
    { length: lastDay.getDate() },
    (_, i) => i + 1
  );

  // 오늘 날짜 비교용
  const today = new Date();
  const isSameYMD = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  return (
    <div className='bg-white rounded-[0.92375rem] shadow-[0_0_15px_rgba(0,0,0,0.08)] p-4 sm:p-6 h-full'>
      {/* 헤더 */}
      <div className='flex flex-col sm:flex-row items-center justify-between gap-3 mb-4'>
        <div className='w-[11.25rem] hidden sm:block' />
        <div className='flex items-center gap-3 sm:gap-6'>
          <button
            onClick={handlePrevMonth}
            className='p-2 rounded-lg hover:bg-gray-50 text-base-muted hover:text-base-foreground transition-colors'
            aria-label='이전 달'
            type='button'
          >
            <IoIosArrowBack className='w-5 h-5' />
          </button>
          <h2 className='text-base-foreground text-[1.05rem] font-semibold whitespace-nowrap tracking-tight'>
            {currentDate.getFullYear()}년 {currentDate.getMonth() + 1}월
          </h2>
          <button
            onClick={handleNextMonth}
            className='p-2 rounded-lg hover:bg-gray-50 text-base-muted hover:text-base-foreground transition-colors'
            aria-label='다음 달'
            type='button'
          >
            <IoIosArrowForward className='w-5 h-5' />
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

      <div className={isMobile ? '' : 'flex gap-6'}>
        <div className={`bg-white rounded-xl p-2 w-full`}>
          {/* 요일 헤더 */}
          <div className='grid grid-cols-7 mb-1'>
            {weekDays.map((day, index) => (
              <div
                key={day}
                className={`text-center text-[0.85rem] font-medium py-2 ${
                  index === 0
                    ? 'text-rose-500'
                    : index === 6
                      ? 'text-sky-600'
                      : 'text-gray-700'
                }`}
              >
                {day}
              </div>
            ))}
          </div>

          {/* 날짜 그리드 */}
          <div className='grid grid-cols-7 divide-x divide-y divide-gray-100 border border-gray-100 rounded-lg overflow-hidden'>
            {/* 이전 달 날짜 */}
            {prevMonthDays.map((day) => (
              <div
                key={`prev-${day}`}
                className='relative bg-gray-50 min-h-[44px] lg:min-h-[64px] p-2 text-gray-400 select-none'
              >
                <span className='absolute top-1 lg:top-2 left-1 lg:left-2 text-xs lg:text-sm'>
                  {day}
                </span>
              </div>
            ))}

            {/* 현재 달 날짜 */}
            {currentMonthDays.map((day) => {
              const cellDate = new Date(
                currentDate.getFullYear(),
                currentDate.getMonth(),
                day
              );
              const isSelected =
                !!externalSelectedDate &&
                externalSelectedDate.getDate() === day &&
                externalSelectedDate.getMonth() === currentDate.getMonth() &&
                externalSelectedDate.getFullYear() ===
                  currentDate.getFullYear();
              const isToday = isSameYMD(cellDate, today);

              // 날짜 기반 결정적 난수 생성기
              const seed = seedFromYMD(
                cellDate.getFullYear(),
                cellDate.getMonth(),
                cellDate.getDate()
              );
              const r1 = mulberry32(seed + 1);
              const r2 = mulberry32(seed + 2);
              const r3 = mulberry32(seed + 3);
              const r4 = mulberry32(seed + 4);
              const r5 = mulberry32(seed + 5);
              const r6 = mulberry32(seed + 6);

              // 이동은 퍼센트(칸 크기와 무관하게 체감 ↑), 범위 대칭!
              const dxPct = between(r1(), -14, 14); // -14% ~ 14%
              const dyPct = between(r2(), -12, 12); // -12% ~ 12%
              const rot = between(r3(), -28, 28); // -28deg ~ 28deg
              const op = between(r4(), 0.82, 0.98); // 0.82 ~ 0.98
              const origin = `${between(r5(), 30, 70)}% ${between(r6(), 30, 70)}%`;

              const stamped = hasStampOnDate(catPawStamps, cellDate);

              return (
                <div
                  key={day}
                  onClick={() => onDateSelect(cellDate)}
                  className={`group relative cursor-pointer min-h-[44px] lg:min-h-[64px] p-2 transition-colors
                    ${isSelected ? 'ring-2 ring-primary ring-inset' : ''}
                    ${stamped ? 'hover:bg-gray-50' : 'hover:bg-gray-50'}
                  `}
                >
                  <span
                    className={`absolute top-1 lg:top-2 left-1 lg:left-2 text-xs lg:text-sm ${
                      isToday ? 'text-primary font-semibold' : 'text-gray-800'
                    }`}
                  >
                    {day}
                  </span>

                  {stamped && (
                    <div className='absolute inset-0 flex items-center justify-center pointer-events-none'>
                      <div
                        style={{
                          transform: `translate(${dxPct}%, ${dyPct}%) rotate(${rot}deg)`,
                          transformOrigin: origin,
                          opacity: op,
                          willChange: 'transform, opacity',
                          transition:
                            'transform 120ms ease-out, opacity 120ms ease-out',
                        }}
                        className='w-[92%] h-[92%]' // 살짝 여백
                      >
                        <CatPawBadge size='full' />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* 다음 달 날짜 */}
            {nextMonthDays.map((day) => (
              <div
                key={`next-${day}`}
                className='relative bg-gray-50 min-h-[44px] lg:min-h-[64px] p-2 text-gray-400 select-none'
              >
                <span className='absolute top-1 lg:top-2 left-1 lg:left-2 text-xs lg:text-sm'>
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
