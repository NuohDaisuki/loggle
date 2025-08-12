//AI 질문 생성 요청 (첫 질문 및 추가질문 생성용)
export interface AiRequest {
  devlogProjectId: number;
  prompt?: string; //optional
  selectedCommitHashes?: string[]; //optional
}

//AI 첫 질문/요약 생성용 아이템
export interface AiPreviewItem {
  summary: string;
  questions: string[];
  tags: string[];
}

//AI 첫 질문/요약 생성 응답
export interface AiPreviewResponse {
  message: string;
  data: AiPreviewItem;
}

//AI 추가질문 생성 응답
export interface AiQuestionResponse {
  message: string;
  data: {
    question: string;
  };
}
