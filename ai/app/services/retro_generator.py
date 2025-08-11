import os
import asyncio
import time
from typing import List, Dict, Any
from app.core.config import settings
from app.models.requests import DevlogForRetro
from langchain_openai import ChatOpenAI

class RetroGenerator:
    def __init__(self):
        self.llm = ChatOpenAI(
            model="gpt-4.1-nano",
            temperature=0.7,
            base_url=settings.OPENAI_API_BASE,
            api_key=settings.OPENAI_API_KEY,
            max_tokens=3000
        )

        # 템플릿별 프롬프트 정의
        self.templates = {
            "KPT": {
                "prompt": self._get_kpt_prompt(),
                "structure": ["keep", "problem", "try"]
            },
            "TIL": {
                "prompt": self._get_til_prompt(),
                "structure": ["today", "insight", "learned"]
            },
            "CSS": {
                "prompt": self._get_css_prompt(),
                "structure": ["continue", "stop", "start"]
            },
            "NONE": {
                "prompt": self._get_none_prompt(),
                "structure": ["text"]
            }
        }

    def _get_kpt_prompt(self) -> str:
        return """
너는 개발자의 회고를 도와주는 전문 컨설턴트야.

아래는 한 명의 개발자가 작성한 **여러 개발일지 데이터**야.
각 일지는 `title`, `content`, `tags`, `createdAt`으로 구성되어 있어.

---

🎯 작성 목적

개발일지들을 분석해서 **KPT 회고 형식**으로 정리해줘.
- **K (Keep)**: 잘했던 점, 계속 유지하고 싶은 것들
- **P (Problem)**: 아쉬웠던 점, 문제가 되었던 것들  
- **T (Try)**: 다음에 시도해보고 싶은 것들, 개선 방향

---

💬 스타일 지침

- 구체적이고 실행 가능한 내용으로 작성해줘
- 개발자 본인이 작성한 것처럼 자연스럽게
- 각 항목당 2-4개의 핵심 포인트만 정리
- 문체는 "~했다", "~이다", "~함/음" 형태로 통일

---

📥 입력 데이터

{devlog_data}

---

📄 출력 형식

Keep:
- (구체적인 잘한 점 1)
- (구체적인 잘한 점 2)
- (구체적인 잘한 점 3)

Problem:
- (구체적인 문제점 1)
- (구체적인 문제점 2)
- (구체적인 문제점 3)

Try:
- (구체적인 시도할 점 1)
- (구체적인 시도할 점 2)
- (구체적인 시도할 점 3)
"""

    def _get_til_prompt(self) -> str:
        return """
너는 개발자의 회고를 도와주는 전문 컨설턴트야.

아래는 한 명의 개발자가 작성한 **여러 개발일지 데이터**야.
각 일지는 `title`, `content`, `tags`, `createdAt`으로 구성되어 있어.

---

🎯 작성 목적

개발일지들을 분석해서 **TIL(Today I Learned) 회고 형식**으로 정리해줘.
- **Today**: 오늘(이 기간 동안) 한 주요 작업들
- **Insight**: 작업하면서 얻은 깨달음이나 인사이트
- **Learned**: 새롭게 배운 기술이나 지식

---

💬 스타일 지침

- 학습과 성장에 초점을 맞춰서 작성
- 기술적 내용을 구체적으로 언급
- 개발자 본인이 작성한 것처럼 자연스럽게
- 문체는 "~했다", "~이다", "~함/음" 형태로 통일

---

📥 입력 데이터

{devlog_data}

---

📄 출력 형식

Today:
(이 기간 동안 수행한 주요 작업들을 시간 순서대로 자연스럽게 서술)
- (핵심 작업 1) 
- (핵심 작업 2)
- (핵심 작업 3)

Insight:
(작업하면서 얻은 깨달음, 인사이트, 중요한 발견들을 구체적으로 서술)
- (깨달음/인사이트 1)
- (깨달음/인사이트 2)
- (깨달음/인사이트 3)

Learned:
(새롭게 배운 기술, 개념, 방법론 등을 구체적으로 나열하고 설명)
- (배운 점 1)
- (배운 점 2)
- (배운 점 3)
"""

    def _get_css_prompt(self) -> str:
        return """
너는 개발자의 회고를 도와주는 전문 컨설턴트야.

아래는 한 명의 개발자가 작성한 **여러 개발일지 데이터**야.
각 일지는 `title`, `content`, `tags`, `createdAt`으로 구성되어 있어.

---

🎯 작성 목적

개발일지들을 분석해서 **CSS 회고 형식**으로 정리해줘.
- **Continue**: 계속해서 유지하고 싶은 좋은 습관이나 방법들
- **Stop**: 그만두고 싶은 나쁜 습관이나 비효율적인 방법들
- **Start**: 새롭게 시작하고 싶은 습관이나 시도해보고 싶은 것들

---

💬 스타일 지침

- 행동과 습관 중심으로 작성
- 구체적이고 실행 가능한 내용으로
- 개발자 본인이 작성한 것처럼 자연스럽게
- 각 항목당 2-4개의 핵심 포인트만 정리
- 문체는 "~하기", "~것" 형태로 통일

---

📥 입력 데이터

{devlog_data}

---

📄 출력 형식

Continue:
- (계속 유지할 좋은 습관 1)
- (계속 유지할 좋은 습관 2)
- (계속 유지할 좋은 습관 3)

Stop:
- (그만둘 나쁜 습관 1)
- (그만둘 나쁜 습관 2)
- (그만둘 나쁜 습관 3)

Start:
- (새로 시작할 습관 1)
- (새로 시작할 습관 2)
- (새로 시작할 습관 3)
"""

    def _get_none_prompt(self) -> str:
        return """
너는 개발자의 회고를 도와주는 전문 컨설턴트야.

아래는 한 명의 개발자가 작성한 **여러 개발일지 데이터**야.
각 일지는 `title`, `content`, `tags`, `createdAt`으로 구성되어 있어.

---

🎯 작성 목적

개발일지들을 분석해서 **질문 3개와 그에 대한 답변** 형식으로 회고를 작성해줘.
질문은 content들을 보고 자유롭게 생성해
각 답변은 개발자의 실제 경험처럼 구체적으로 작성하고, 문체는 "~했다", "~이다", "~함/음" 형태로 통일해.

⚠️ 중요: 각 답변은 반드시 2-3개의 문장으로 나누어야 하며, 문장 사이에는 반드시 \n을 넣어야 함!

---

📥 입력 데이터

{devlog_data}

---

📄 출력 형식 (반드시 이 형태로!)
Q1: 이번 개발 기간 동안 가장 뿌듯했던 순간은?
A1: 첫 번째 문장으로 핵심 내용을 설명함.\n두 번째 문장으로 구체적인 과정을 설명함.\n세 번째 문장으로 결과나 느낀 점을 설명함.

Q2: 예상보다 시간이 많이 걸린 작업과 그 이유는?
A2: 첫 번째 문장으로 어려웠던 작업을 설명함.\n두 번째 문장으로 구체적인 문제점을 설명함.\n세 번째 문장으로 해결 과정을 설명함.

Q3: 팀원들과의 협업에서 배운 점은?
A3: 첫 번째 문장으로 배운 핵심 내용을 설명함.\n두 번째 문장으로 구체적인 사례를 설명함.\n세 번째 문장으로 앞으로의 다짐을 설명함.

반드시 \n을 넣어서 문장을 나누어야 합니다!

"""

    async def generate_retro_draft(self, devlogs: List[DevlogForRetro], template: str) -> Dict[str, Any]:
        start_time = time.time()

        # 1. 개발일지 데이터를 문자열로 변환
        devlog_blocks = []
        for devlog in devlogs:
            tags_str = ", ".join(devlog.tags)
            block = f"""
제목: {devlog.title}
작성일: {devlog.createdAt}
태그: {tags_str}
내용:
{devlog.content}
"""
            devlog_blocks.append(block)

        devlog_data = "\n" + "="*50 + "\n".join(devlog_blocks)

        # 2. 템플릿에 맞는 프롬프트 가져오기
        template_info = self.templates.get(template)
        if not template_info:
            raise ValueError(f"지원하지 않는 템플릿: {template}")

        prompt = template_info["prompt"].format(devlog_data=devlog_data)

        # 3. AI 호출
        try:
            response = await asyncio.get_event_loop().run_in_executor(
                None, self.llm.invoke, prompt
            )
            ai_response = response.content.strip()

            # 4. 응답 파싱해서 구조화
            parsed_content = self._parse_response(ai_response, template)

            end_time = time.time()
            print(f"회고 초안 생성 완료! 템플릿: {template}, 실행 시간: {end_time - start_time:.2f}초")

            return {
                "template": template,
                "content": parsed_content
            }

        except Exception as e:
            print(f"❌ 회고 생성 실패: {str(e)}")
            raise

    def _parse_response(self, ai_response: str, template: str) -> Dict[str, str]:
        """AI 응답을 템플릿에 맞게 파싱"""
        
        if template == "KPT":
            return self._parse_kpt_response(ai_response)
        elif template == "TIL":
            return self._parse_til_response(ai_response)
        elif template == "CSS":
            return self._parse_css_response(ai_response)
        elif template == "NONE":
            return self._parse_none_response(ai_response)  # ← 이렇게 수정!
        else:
            return {"text": ai_response}

    def _parse_kpt_response(self, response: str) -> Dict[str, str]:
        """KPT 응답 파싱"""
        sections = {"keep": "", "problem": "", "try": ""}
        
        current_section = None
        lines = response.split('\n')
        
        for line in lines:
            line = line.strip()
            if line.lower().startswith('keep:'):
                current_section = "keep"
                continue
            elif line.lower().startswith('problem:'):
                current_section = "problem"
                continue
            elif line.lower().startswith('try:'):
                current_section = "try"
                continue
            
            if current_section and line:
                if sections[current_section]:
                    sections[current_section] += '\n' + line
                else:
                    sections[current_section] = line
        
        return sections

    def _parse_til_response(self, response: str) -> Dict[str, str]:
        """TIL 응답 파싱"""
        sections = {"today": "", "insight": "", "learned": ""}
        
        current_section = None
        lines = response.split('\n')
        
        for line in lines:
            line = line.strip()
            if line.lower().startswith('today:'):
                current_section = "today"
                continue
            elif line.lower().startswith('insight:'):
                current_section = "insight"
                continue
            elif line.lower().startswith('learned:'):
                current_section = "learned"
                continue
            
            if current_section and line:
                if sections[current_section]:
                    sections[current_section] += '\n' + line
                else:
                    sections[current_section] = line
        
        return sections

    def _parse_css_response(self, response: str) -> Dict[str, str]:
        """CSS 응답 파싱"""
        sections = {"continue": "", "stop": "", "start": ""}
        
        current_section = None
        lines = response.split('\n')
        
        for line in lines:
            line = line.strip()
            if line.lower().startswith('continue:'):
                current_section = "continue"
                continue
            elif line.lower().startswith('stop:'):
                current_section = "stop"
                continue
            elif line.lower().startswith('start:'):
                current_section = "start"
                continue
            
            if current_section and line:
                if sections[current_section]:
                    sections[current_section] += '\n' + line
                else:
                    sections[current_section] = line
        
        return sections
    
    def _parse_none_response(self, response: str) -> Dict[str, str]:
        """NONE 응답 파싱 - 질문답변을 각각 필드로 분리"""
        result = {"Q1": "", "A1": "", "Q2": "", "A2": "", "Q3": "", "A3": ""}
        
        lines = response.split('\n')
        current_key = None
        
        for line in lines:
            line = line.strip()
            if not line:
                continue
                
            # Q1, Q2, Q3 패턴 매칭
            if line.startswith('Q1:'):
                current_key = "Q1"
                result[current_key] = line[3:].strip()  # "Q1: " 제거
            elif line.startswith('A1:'):
                current_key = "A1"
                result[current_key] = line[3:].strip()  # "A1: " 제거
            elif line.startswith('Q2:'):
                current_key = "Q2"
                result[current_key] = line[3:].strip()
            elif line.startswith('A2:'):
                current_key = "A2"
                result[current_key] = line[3:].strip()
            elif line.startswith('Q3:'):
                current_key = "Q3"
                result[current_key] = line[3:].strip()
            elif line.startswith('A3:'):
                current_key = "A3"
                result[current_key] = line[3:].strip()
            elif current_key and line:
                # 이어지는 내용이 있는 경우 줄바꿈으로 연결
                if result[current_key]:
                    result[current_key] += '\n' + line
                else:
                    result[current_key] = line
        
        return result