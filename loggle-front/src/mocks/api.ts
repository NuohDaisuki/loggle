// utils/mockApi.ts - Mock API 함수들 생성
export const mockApiDelay = (ms: number = 1000) => 
  new Promise(resolve => setTimeout(resolve, ms));

export const mockGenerateAIContent = async () => {
  await mockApiDelay(30000); // 30초 딜레이로 로딩 시뮬레이션
  
  return {
    message: "개발일지 생성 및 AI 요약/질문 완료",
    data: {
      summary: `# 오늘의 개발 일지

## 학습한 내용
- React Hook의 useEffect 사용법을 익혔습니다
- TypeScript 인터페이스 정의 방법을 학습했습니다
- API 연동 시 에러 핸들링 방법을 연구했습니다

## 해결한 문제
1. **상태 관리 이슈**: useState와 useEffect의 dependency array 설정
2. **타입 에러**: 제네릭을 활용한 타입 안정성 확보
3. **성능 최적화**: useMemo를 활용한 불필요한 리렌더링 방지

## 내일 할 일
- [ ] 커스텀 훅 리팩토링
- [ ] 단위 테스트 작성
- [ ] 코드 리뷰 반영`,
      questions: [
        "오늘 학습한 React Hook 중에서 가장 어려웠던 부분은 무엇인가요?",
        "TypeScript를 사용하면서 느낀 장점과 단점은 무엇인가요?",
        "API 에러 핸들링에서 사용자 경험을 개선할 수 있는 방법은 무엇일까요?"
      ],
      tags: ["React", "TypeScript", "Hook"]
    }
  };
};

export const mockGenerateQuestion = async () => {
  await mockApiDelay(1000);
  
  const questions = [
    "코드의 가독성을 높이기 위해 어떤 노력을 했나요?",
    "팀원과의 협업에서 겪은 어려움과 해결 방법은?",
    "이번 프로젝트에서 가장 만족스러운 부분은 무엇인가요?",
    "다음에 비슷한 문제를 만났을 때 어떻게 접근할 건가요?",
    "오늘 작업한 코드에서 개선할 점이 있다면?"
  ];
  
  const randomQuestion = questions[Math.floor(Math.random() * questions.length)];
  
  return {
    message: "질문 생성 성공",
    data: {
      question: randomQuestion
    }
  };
};

export const mockSaveDevLog = async (data: any) => {
  await mockApiDelay(1500);
  
  // 로컬 스토리지에 저장 (선택적)
  const existingLogs = JSON.parse(localStorage.getItem('devlogs') || '[]');
  const newLog = {
    id: Date.now(),
    ...data,
    createdAt: new Date().toISOString()
  };
  
  localStorage.setItem('devlogs', JSON.stringify([...existingLogs, newLog]));
  
  return {
    message: "개발일지 저장 성공",
    data: null
  };
};
