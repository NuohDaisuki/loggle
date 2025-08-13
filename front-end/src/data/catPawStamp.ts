export interface CatPawStamp {
  devlogId: number;
  createdAt: string;
}

export interface CatPawStampResponse {
  message: string;
  data: CatPawStamp[];
}

// 2025년 7월 예시 데이터
export const exampleCatPawStamps: CatPawStamp[] = [
  { devlogId: 1, createdAt: '2025-07-01T09:00:00.128965' },
  { devlogId: 2, createdAt: '2025-07-03T10:30:00.128965' },
  { devlogId: 3, createdAt: '2025-07-05T14:20:00.128965' },
  { devlogId: 4, createdAt: '2025-07-07T11:15:00.128965' },
  { devlogId: 5, createdAt: '2025-07-09T16:45:00.128965' },
  { devlogId: 6, createdAt: '2025-07-11T08:30:00.128965' },
  { devlogId: 7, createdAt: '2025-07-13T13:25:00.128965' },
  { devlogId: 8, createdAt: '2025-07-15T15:10:00.128965' },
  { devlogId: 9, createdAt: '2025-07-17T12:40:00.128965' },
  { devlogId: 10, createdAt: '2025-07-19T17:20:00.128965' },
  { devlogId: 11, createdAt: '2025-07-21T10:50:00.128965' },
  { devlogId: 12, createdAt: '2025-07-23T14:35:00.128965' },
  { devlogId: 13, createdAt: '2025-07-25T09:15:00.128965' },
  { devlogId: 14, createdAt: '2025-07-27T11:55:00.128965' },
  { devlogId: 15, createdAt: '2025-07-29T16:30:00.128965' },
  { devlogId: 16, createdAt: '2025-07-31T13:45:00.128965' },
  { devlogId: 17, createdAt: '2025-08-02T09:40:00.128965' },
  { devlogId: 18, createdAt: '2025-08-04T14:15:00.128965' },
  { devlogId: 19, createdAt: '2025-08-06T11:30:00.128965' },
  { devlogId: 20, createdAt: '2025-08-08T16:55:00.128965' },
];

// 날짜별로 도장 데이터를 그룹화하는 유틸리티 함수
export const groupStampsByDate = (
  stamps: CatPawStamp[]
): Record<string, CatPawStamp[]> => {
  return stamps.reduce(
    (acc, stamp) => {
      const date = new Date(stamp.createdAt).toISOString().split('T')[0]; // YYYY-MM-DD 형식
      if (!acc[date]) {
        acc[date] = [];
      }
      acc[date].push(stamp);
      return acc;
    },
    {} as Record<string, CatPawStamp[]>
  );
};

// 특정 날짜에 도장이 있는지 확인하는 유틸리티 함수
export const hasStampOnDate = (stamps: CatPawStamp[], date: Date): boolean => {
  // YYYY-MM-DD 형식으로 날짜 문자열 생성
  const dateString = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

  return stamps.some((stamp) => {
    // createdAt에서 날짜 부분만 추출 (YYYY-MM-DD)
    const stampDateString = stamp.createdAt.split('T')[0];
    return stampDateString === dateString;
  });
};
