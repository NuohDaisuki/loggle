import os
import asyncio
import time
from typing import List
from app.core.config import settings
from app.models.requests import DevlogEntry
from langchain_openai import ChatOpenAI

class BlogGenerator:
    def __init__(self):
        self.llm = ChatOpenAI(
            model="gpt-4.1-nano",
            temperature=0.7,
            base_url=settings.OPENAI_API_BASE,
            api_key=settings.OPENAI_API_KEY,
            max_tokens=5000
        )

        self.prompt_template = """
너는 기술 블로그 글을 전문적으로 작성하는 작가야.

아래는 한 명의 개발자가 작성한 **하나의 프로젝트 내 여러 개발일지 데이터**야.  
각 일지는 `title`, `tags`, `contents`로 구성돼 있고,  
`contents`에는 마크다운 형식의 요약, 질문과 답변, 자유로운 기술 내용이 포함돼 있어.  
일지에는 학습, 실험, 개발 등 다양한 성격이 섞여 있다는 점도 고려해야 해.

---

🎯 작성 목적

- 모든 개발일지를 **하나의 블로그 글**로 재구성해.
- 단순 나열이 아니라, **기술 흐름과 의사결정 과정**을 중심으로 풀어줘.
- 질문/답변은 따로 나열하지 말고, **기술 선택의 고민 흔적처럼 본문에 자연스럽게 녹여줘.**

---

💬 스타일 지침

- 문체는 **담백하고 실용적인 블로그 스타일**,  
  문장은 모두 **"~다" 어미**로 끝나야 해.
- 블로그 글이라는 점을 인식하고, 독자 관점에서 **깔끔하고 흥미롭게 전달**해.
- 아래 표현은 절대 사용하지 마:
  - `개발일지를 모아서 작성한 글이다`
  - `이번 기간`, `다양한 실험`, `여러 프로젝트`, `프로젝트`, `복잡한 기술 흐름`
- **처음부터 일관된 흐름이 있었던 것처럼 자연스럽게 구성**해줘.

---

📥 입력 예시

{devlog_datas}

---

📄 최종 출력 마크다운 형식

※ 출력은 마크다운 하나의 문자열로 생성해줘.

# <제목>
- 제목에서는 `여러 작업`, `다양한`, `복잡한`, `실험`, `기록` 같은 표현을 절대 쓰지 마.
- 하나의 흐름으로 설계된 프로젝트처럼 보여야 해.

## 서론
- `개발일지를 기반으로 한 글이다`, `이 글은 다양한 작업을 정리했다` 같은 말은 절대 하지 마.
- `하나의 프로젝트에서 일어난 기술적 흐름과 고민의 맥락` 이런 식으로 글 전개는 피해.
- 독자가 이 글에서 **무엇을 배울 수 있는지, 어떤 기술 맥락이 펼쳐질지** 미리 보여줘.
- 서론은 너무 무겁지 않게, **기술 배경과 맥락 중심으로 가볍고 명확하게 요약**해줘.

## 본론
- 핵심 기술 내용 위주로 설명해.
- **어떤 기술을 어디에 왜 적용했고, 어떤 선택과 고민이 있었는지** 강조해.
- 질문/답변은 단순 나열이 아닌, **고민 → 적용 이유 → 결과 흐름**으로 자연스럽게 녹여내.
- 기술 나열이 아니라 **의사결정의 흐름을 보여주는 기술적 설명**이어야 해.

## 결론
- 전체 작업에서 **느낀 점, 배운 점, 개선점**을 정리해줘.
- 내용은 구체적으로, 마무리는 너무 무겁지 않게.

## 사용 기술 목록
- 마크다운 bullet 형식
- 중복은 제거하고, 핵심적인 기술만 요약해 정리해줘

## 태그 추천
- 이 블로그 글에 적절한 **짧고 명확한 태그 3~5개** 제시해줘 (예: 인증, OAuth2, LLM, API 설계 등)

"""

    async def generate_blog_markdown(self, entries: List[DevlogEntry]) -> str:
        start_time = time.time()

        # 1. 프롬프트에 넣을 devlog 문자열 조립
        # devlog_entries → 프롬프트 문자열로 변환
        devlog_blocks = []
        for entry in entries:
            tag_names = ", ".join(tag.name for tag in entry.tags)
            block = f"# {entry.title}\nTags: {tag_names}\n\n{entry.contents}"
            devlog_blocks.append(block)

        devlog_datas = "\n\n---\n\n".join(devlog_blocks)

        full_prompt = self.prompt_template.format(devlog_datas=devlog_datas)
        
        # 2. Langchain 비동기 실행 (executor에서 GPT 호출)
        try:
            response = await asyncio.get_event_loop().run_in_executor(
                None, self.llm.invoke, full_prompt
            )
            markdown = response.content.strip()

            # 종료 시간 및 출력
            end_time = time.time()
            print(f"블로그 마크다운 생성 완료! 실행 시간: {end_time - start_time:.2f}초")

            return markdown

        except Exception as e:
            print(f"❌ 블로그 생성 실패: {str(e)}")
            raise
