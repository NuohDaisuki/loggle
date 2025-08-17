// src/pages/Guide.tsx
import { useMemo, useState } from 'react';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '@/components/SEO';
import { IoMdMenu } from 'react-icons/io';
import LogoutButton from '@/components/atoms/LogoutButton';

type StepKey = 'intro' | 'what' | 'write' | 'retro' | 'finish';

const Guide = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // 현재 섹션 인덱스
  const [activeIndex, setActiveIndex] = useState(0);

  // 섹션 목록
  const sections = useMemo(
    () =>
      [
        {
          key: 'intro' as StepKey,
          title: '들어가며',
          content: (
            <div className='space-y-10 md:space-y-24'>
              {/* 섹션 1 */}
              <section className='space-y-3'>
                <h2 className='text-xl md:text-2xl font-semibold tracking-tight'>
                  왜 로글인가?
                </h2>

                <p className='leading-relaxed text-stone-700 dark:text-stone-300'>
                  코드는 열심히 짜고 커밋까지 했는데, 정작{' '}
                  <strong>하루를 돌아보는 기록</strong>은 놓치기 쉬워요.
                  피곤하기도 하고, 시간이 없기도 하고,{' '}
                  <strong>무엇부터 써야 할지 막막</strong>할 때가 많죠.
                </p>

                <p className='leading-relaxed text-stone-700 dark:text-stone-300'>
                  <strong>로글</strong>은{' '}
                  <strong>오늘의 Git 작업 내역을 자동으로 모아</strong> 핵심을
                  읽고 <strong>AI가 질문 2~3개를 먼저 건네요</strong>. 여러분은
                  그 질문에 <strong>짧게 답하기만 하면</strong> 개발일지가
                  완성돼요. 글을 ‘쓰는’ 부담보다{' '}
                  <strong>대답만 하면 되는 흐름</strong>으로 기록을 붙잡아 주는{' '}
                  개발 일지 파트너예요.
                </p>
              </section>

              {/* 섹션 2 */}
              <section className='space-y-3'>
                <h2 className='text-xl md:text-2xl font-semibold tracking-tight'>
                  이 가이드에서는 다음을 빠르게 익힐 수 있어요.
                </h2>
                <ul className='list-disc pl-6 space-y-2 leading-relaxed'>
                  <li>로글의 기본 개념과 구조</li>
                  <li>
                    개인 <strong>개발일지 작성</strong> 방법
                  </li>
                  <li>
                    작성한 일지로 <strong>회고</strong>를 만드는 방법(개인/팀)
                  </li>
                </ul>
              </section>

              {/* TIP 박스 */}
              <section className='space-y-3'>
                <div className='rounded-2xl border border-stone-200 dark:border-stone-700 bg-stone-50/80 dark:bg-stone-900/40 p-4'>
                  <p className='text-sm leading-relaxed'>
                    <span className='font-semibold'>TIP. </span>
                    로글은 “멋진 글을 길게 쓰는 서비스”라기보다,{' '}
                    <strong>
                      오늘의 작업을 놓치지 않고 기록으로 남기도록
                    </strong>{' '}
                    도와주는 서비스예요. 일단 <strong>짧게 답하고</strong>,
                    나중에 다듬어도 충분해요.
                  </p>
                </div>
              </section>

              {/* 섹션 3 */}
              <section className='space-y-3'>
                <h2 className='text-xl md:text-2xl font-semibold tracking-tight'>
                  이럴 때 특히 유용해요
                </h2>
                <p className='leading-relaxed'>
                  짧은 시간에도 기록의 끈을 놓치지 않도록, 로글이 시작점을
                  만들어 드려요.
                </p>
                <ul className='list-disc pl-6 space-y-2 leading-relaxed'>
                  <li>
                    <strong>커밋은 했는데</strong> 무슨 말을 써야 할지 모르겠을
                    때 — <em>AI가 질문으로 시작을 열어요.</em>
                  </li>
                  <li>
                    <strong>시간이 없을 때</strong> —{' '}
                    <em>핵심만 답하고 저장하면 끝.</em>
                  </li>
                  <li>
                    <strong>취업/실력을 올리고 싶은데</strong> 리뷰 습관이 없을
                    때 —{' '}
                    <em>
                      매일 작성하도록 가볍게 독려하고, 일지마다 생각거리를
                      제안해요.
                    </em>
                  </li>
                  <li>
                    <strong>며칠 쉬어서 무엇부터 다시 해야 할지</strong> 모를 때
                    — <em>최근 저장 시점 이후 커밋부터 자동 추적해요.</em>
                  </li>
                  <li>
                    <strong>블로그나 포트폴리오로</strong> 정리하고 싶을 때 —{' '}
                    <em>마크다운으로 바로 변환해요.</em>
                  </li>
                  <li>
                    <strong>팀에 회고 문화를</strong> 가볍게 도입하고 싶을 때 —{' '}
                    <em>개인 일지를 묶어 팀 회고로 자연스럽게 확장돼요.</em>
                  </li>
                </ul>
              </section>
            </div>
          ),
        },
        {
          key: 'what' as StepKey,
          title: '로글이 뭐야?',
          content: (
            <div className='space-y-10 md:space-y-24'>
              {/* 한 문장으로 설명 */}
              <section className='space-y-3'>
                <h2 className='text-xl md:text-2xl font-semibold tracking-tight'>
                  한 문장으로 설명하면…
                </h2>
                <blockquote className='border-l-4 border-stone-300 pl-4 text-stone-700 dark:text-stone-300'>
                  “개인의 Git 커밋 기록 → AI 질문 → 답변만으로 개발일지 완성 →
                  회고로 확장”
                </blockquote>
                <img
                  src='/images/devHome.png'
                  alt='개발일지 홈'
                  className='w-auto h-auto hidden sm:block'
                />
                <p className='leading-relaxed text-stone-700 dark:text-stone-300'>
                  <strong>로글</strong>은 <strong>개발일지 플랫폼</strong>
                  이에요. Git 커밋을 자동으로 모아 맥락을 읽고, 거기서 나온{' '}
                  <strong>질문 3개</strong>로 시작을 열어줘요. 질문에
                  <strong> 짧게 답하면 마크다운 일지</strong>가 만들어지고,
                  이렇게 쌓인 일지는
                  <strong> 개인/팀 회고</strong>로 자연스럽게 확장돼요.
                </p>
              </section>

              {/* 핵심 구성 요소 */}
              <section className='space-y-3'>
                <h2 className='text-xl md:text-2xl font-semibold tracking-tight'>
                  핵심 구성 요소
                </h2>
                <ul className='list-disc pl-6 space-y-4 leading-relaxed'>
                  <li>
                    <span className='font-semibold'>개발일지 Space (개인)</span>
                    <p className='mt-1 text-stone-700 dark:text-stone-300'>
                      프로젝트(레포지토리)별로{' '}
                      <strong>최근 저장 시점 이후 최대 48시간</strong>의 커밋을
                      분석해
                      <strong> 질문 3개</strong>를 생성하고,{' '}
                      <strong>답변 → 문서화(마크다운)</strong>까지 이어줘요.
                    </p>
                  </li>
                  <li>
                    <span className='font-semibold'>
                      회고 Space (출시 준비 중)
                    </span>
                    <p className='mt-1 text-stone-700 dark:text-stone-300'>
                      선택한 개발일지들로 <strong>회고 템플릿</strong>(예: KPT,
                      4L, Starfish 등)에 맞춰
                      <strong> AI 초안</strong>을 만들고, 수정 후{' '}
                      <strong>제출/공유</strong>해요.
                    </p>
                  </li>
                </ul>
              </section>

              {/* 동작 원리 */}
              <section className='space-y-3'>
                <h2 className='text-xl md:text-2xl font-semibold tracking-tight'>
                  동작 원리(기본)
                </h2>
                <pre className='whitespace-pre-wrap rounded-2xl border border-stone-200 dark:border-stone-700 bg-stone-50/80 dark:bg-stone-900/40 p-4 text-sm leading-relaxed font-mono'>
                  {`Git 연동(GitHub/GitLab)
  → 최근 커밋 수집 (기본: 오늘, 옵션: 최근 저장 시점 이후 최대 48시간)
  → 커밋 메시지 & 변경 파일 맥락 분석
  → AI가 질문 3개 생성
  → 사용자는 질문에 짧게 답변
  → 개발일지 자동 문서화(마크다운) & 태그 생성
  → 개인/팀 회고 템플릿으로 확장`}
                </pre>
              </section>
            </div>
          ),
        },
        {
          key: 'write' as StepKey,
          title: '개발일지를 써보자',
          content: (
            <div className='space-y-10 md:space-y-24'>
              {/* 간단한 개발일지 생성 과정 */}
              <section className='space-y-3'>
                <h2 className='text-xl md:text-2xl font-semibold tracking-tight'>
                  간단한 개발일지 생성 과정
                </h2>
                <ol className='list-decimal pl-6 space-y-2 leading-relaxed'>
                  <li>
                    <strong>Git 연동</strong>: GitHub 또는 GitLab 계정을
                    연결해요.
                    <span className='ml-1 text-xs text-stone-500'>
                      (마이페이지에서 토큰을 등록할 수 있어요)
                    </span>
                  </li>
                  <li>
                    <strong>프로젝트 등록</strong>: 레포지토리 URL을 프로젝트에
                    추가해요.
                    <span className='ml-1 text-xs text-stone-500'>
                      (한 프로젝트에 여러 레포지토리 가능)
                    </span>
                  </li>
                  <li>
                    <strong>질문 확인</strong>: 오늘/최근 커밋을 기반으로 생성된{' '}
                    <strong>질문 3개</strong>를 확인해요. 필요하면 질문을 더
                    추가할 수 있어요.
                  </li>
                  <li>
                    <strong>답변 작성</strong>: 짧게라도{' '}
                    <strong>바로 답변</strong>해요.
                    <span className='ml-1 text-xs text-stone-500'>
                      (재생성/추가/삭제 모두 가능)
                    </span>
                  </li>
                  <li>
                    <strong>저장 & 문서화</strong>: 저장하면{' '}
                    <strong>마크다운 일지</strong>가 자동 생성돼요.
                    <span className='ml-1 text-xs text-stone-500'>
                      (블로그/포트폴리오로 내보내기 가능)
                    </span>
                  </li>
                </ol>

                {/* 권장 루틴 콜아웃 */}
                <div className='rounded-2xl border border-stone-200 dark:border-stone-700 bg-stone-50/80 dark:bg-stone-900/40 p-4'>
                  <p className='text-sm leading-relaxed'>
                    <span className='font-semibold'>권장 루틴:</span> 업무 종료
                    직전 <strong>5분</strong> → 로글 열기 → 질문 답변 → 저장.
                    끝!
                  </p>
                </div>
              </section>

              {/* 자세하게 알아보자 */}
              <section className='space-y-5'>
                <h2 className='text-xl md:text-2xl font-semibold tracking-tight'>
                  자세하게 알아보자!
                </h2>

                {/* A. 프로젝트 & 커밋 수집 */}
                <div className='space-y-2'>
                  <h3 className='text-lg md:text-xl font-semibold'>
                    A. 프로젝트 & 커밋 수집
                  </h3>
                  <ul className='list-disc pl-6 space-y-2 leading-relaxed'>
                    <li>
                      개발일지 프로젝트를 만들고{' '}
                      <strong>레포지토리를 연결</strong>해요. 연결된
                      레포지토리에서 커밋 내역을 가져올 수 있어요.
                    </li>
                    <li>
                      연결 전에 <strong>마이페이지에서 Git 토큰</strong>을
                      등록해 두세요.
                      <span className='ml-1 text-xs text-stone-500'>
                        (유효기간이 남은 토큰인지 확인)
                      </span>
                    </li>
                    <li>
                      <strong>수집 범위</strong>: 마지막 개발일지 작성 이후
                      커밋(최대 48시간).
                    </li>
                    <li>
                      원하는 커밋을 선택하면 AI가 내용을 읽고 질문을 생성해요.
                      커밋이 너무 크면{' '}
                      <em>분석에 시간이 조금 더 걸릴 수 있어요</em>.
                    </li>
                  </ul>
                  <img
                    src='/images/devA.png'
                    alt='개발일지A'
                    className='w-auto h-auto hidden sm:block'
                  />
                </div>

                {/* B. AI 질문과 태그 생성 */}
                <div className='space-y-2'>
                  <h3 className='text-lg md:text-xl font-semibold'>
                    B. AI 질문과 태그 생성
                  </h3>
                  <ul className='list-disc pl-6 space-y-2 leading-relaxed'>
                    <li>
                      선택한 커밋을 바탕으로 질문을 생성해요.{' '}
                      <strong>커밋을 작게 나누고 메시지를 구체적으로</strong>{' '}
                      쓸수록 더 좋은 질문이 나와요.
                    </li>
                    <li className='space-y-1'>
                      <span className='block'>예시 질문:</span>
                      <ul className='list-disc pl-6 space-y-1'>
                        <li>“User 테이블을 나누신 이유가 있나요?”</li>
                        <li>
                          “오늘 구조 리팩토링에서 가장 고민된 지점은
                          무엇이었나요?”
                        </li>
                      </ul>
                    </li>
                    <li>
                      <strong>질문 재생성/추가/수정</strong> 지원 — 마음에 들지
                      않는 질문은 원하는 흐름에 맞게 고칠 수 있어요.
                    </li>
                    <li>
                      <strong>태그 자동 생성</strong> — AI가 제안하지만,
                      필요하면 자유롭게 수정하세요.
                    </li>
                  </ul>
                  <img
                    src='/images/devB.png'
                    alt='개발일지B'
                    className='w-auto h-auto hidden sm:block'
                  />
                </div>

                {/* C. 답변 작성 팁 */}
                <div className='space-y-2'>
                  <h3 className='text-lg md:text-xl font-semibold'>
                    C. 질문에 대한 답변 작성 팁!
                  </h3>
                  <ul className='list-disc pl-6 space-y-2 leading-relaxed'>
                    <li>
                      <strong>핵심 먼저</strong>: 의도(왜), 방법(어떻게),
                      어려움/해결(무엇을)
                    </li>
                    <li>
                      시간이 없으면 <strong>키워드 메모</strong>만 남기고 나중에
                      보완해도 좋아요.
                    </li>
                    <li>
                      가능하면 관련 <strong>코드 조각</strong>을 짧게 포함해
                      주세요.
                    </li>
                  </ul>
                </div>

                {/* D. 블로그 요약 */}
                <div className='space-y-2'>
                  <h3 className='text-lg md:text-xl font-semibold'>
                    D. 블로그 요약
                  </h3>
                  <p className='leading-relaxed text-stone-700 dark:text-stone-300'>
                    그동안 작성한 여러 개의 개발일지를 선택해서 한 번에 {' '}
                     <strong>블로그용 글</strong>로 만들어 보세요. AI가 게시에
                    적합한 <strong>마크다운</strong>으로 변환해 줘요. 
                    <br/> 개발일지와 기술 블로그 작성, 두 마리 토끼를 함께 잡아 보세요!
                  </p>
                </div>
              </section>
            </div>
          ),
        },
        {
          key: 'retro' as StepKey,
          title: '회고를 해보자',
          content: (
            <div className='space-y-10 md:space-y-24'>
              {/* 회고? 개발일지와 무엇이 다른 거죠? */}
              <section className='space-y-6'>
                <div className='space-y-4'>
                  <h2 className='text-xl md:text-2xl font-semibold tracking-tight'>
                    회고? 개발일지와 무엇이 다른 거죠?
                  </h2>
                  <div className='rounded-2xl border border-stone-200 dark:border-stone-700 bg-stone-50/80 dark:bg-stone-900/40 p-4'>
                    <div className='space-y-4 text-left'>
                      <div>
                        <h3 className='font-semibold text-orange-800 dark:text-orange-200 mb-2'>
                          📝 개발일지 → 회고
                        </h3>
                        <p className='text-stone-700 dark:text-stone-300 leading-relaxed'>
                          개발 일지들을 묶어 회고 템플릿에 맞춰 <strong>AI 초안을 생성</strong>하고, 
                          사용자는 제공된 형식에 맞춰서 그동안의 개발 일정을 회고 해볼 수 있어요.
                        </p>
                      </div>
                      <div>
                        <h3 className='font-semibold text-orange-800 dark:text-orange-200 mb-2'>
                          👤 개인 vs 팀
                        </h3>
                        <p className='text-stone-700 dark:text-stone-300 leading-relaxed'>
                          <strong>개인 회고</strong>는 나의 개발 일지를 바탕으로 나 혼자 이용할 수 있고, 
                          <strong>팀 회고</strong>는 팀원들이 각자의 개발일지를 바탕으로 회고를 작성하고, 
                          모두의 회고를 취합/분석해서 팀의 방향성을 검토하고 발전시킬 수 있어요.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* 개인 회고는 이렇게 해보세요 */}
              <section className='space-y-6'>
                <h2 className='text-xl md:text-2xl font-semibold tracking-tight'>
                  개인 회고는 이렇게 해보세요
                </h2>
                <div className='grid gap-6 md:gap-8'>
                  <div className='space-y-4'>
                    <div className='flex items-start space-x-4'>
                      <div className='flex-shrink-0 w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center font-semibold'>
                        1
                      </div>
                      <div>
                        <h3 className='font-semibold text-lg mb-2'>회고 프로젝트 생성</h3>
                        <img
                    src='/images/devD-1.png'
                    alt='개발일지D-1'
                    className='w-auto h-auto hidden sm:block'
                  />
                        <p className='text-stone-700 dark:text-stone-300 leading-relaxed'>
                          개발일지를 모아볼 회고 프로젝트를 만들어요.
                        </p>
                        <p className='text-stone-700 dark:text-stone-300 leading-relaxed'>
                          회고 프로젝트와 연결할 개발일지 프로젝트를 선택해요.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className='space-y-4'>
                    <div className='flex items-start space-x-4'>
                      <div className='flex-shrink-0 w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center font-semibold'>
                        2
                      </div>
                      <div>
                        <h3 className='font-semibold text-lg mb-2'>회고 작성</h3>
                        <p className='text-stone-700 dark:text-stone-300 leading-relaxed'>
                          회고 프로젝트에서 회고 작성하기를 클릭해 주세요. 
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className='space-y-4'>
                    <div className='flex items-start space-x-4'>
                      <div className='flex-shrink-0 w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center font-semibold'>
                        3
                      </div>
                      <div>
                        <h3 className='font-semibold text-lg mb-2'>템플릿 & 개발일지 선택</h3>
                        <img
                    src='/images/devD-2.png'
                    alt='개발일지D-2'
                    className='w-auto h-auto hidden sm:block'
                  />
                        <p className='text-stone-700 dark:text-stone-300 leading-relaxed mb-3'>
                          KPT, TIL, CSS, 자유형 회고 템플릿 중 하나를 선택하고, 회고에 포함할 개발일지들을 선택해요.
                        </p>
                        <div className='space-y-4'>
                          <div>
                            <details className='group cursor-pointer'>
                              <summary className='list-none inline-flex items-center space-x-2 text-primary dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-300 border-b border-primary dark:border-primary-400 hover:border-primary-800 dark:hover:border-primary-300 transition-colors'>
                                <strong>KPT</strong>
                                <svg className='w-4 h-4 transform group-open:rotate-180 transition-transform' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                                  <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M19 9l-7 7-7-7' />
                                </svg>
                              </summary>
                              <div className='mt-3 text-sm text-stone-600 dark:text-stone-400 ml-0'>
                                <div className='space-y-1'>
                                  <div><strong>K</strong>eep: 잘했던 것</div>
                                  <div><strong>P</strong>roblem: 문제점</div>
                                  <div><strong>T</strong>ry: 시도해볼 것</div>
                                </div>
                              </div>
                            </details>
                          </div>
                          
                          <div>
                            <details className='group cursor-pointer'>
                              <summary className='list-none inline-flex items-center space-x-2 text-primary dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-300 border-b border-primary dark:border-primary-400 hover:border-primary-800 dark:hover:border-primary-300 transition-colors'>
                                <strong>TIL</strong>
                                <svg className='w-4 h-4 transform group-open:rotate-180 transition-transform' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                                  <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M19 9l-7 7-7-7' />
                                </svg>
                              </summary>
                              <div className='mt-3 text-sm text-stone-600 dark:text-stone-400 ml-0'>
                                <strong>T</strong>oday <strong>I</strong> <strong>L</strong>earned: 오늘 배운 것들을 정리하는 학습 중심 회고
                              </div>
                            </details>
                          </div>
                          
                          <div>
                            <details className='group cursor-pointer'>
                              <summary className='list-none inline-flex items-center space-x-2 text-primary dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-300 border-b border-primary dark:border-primary-400 hover:border-primary-800 dark:hover:border-primary-300 transition-colors'>
                                <strong>CSS</strong>
                                <svg className='w-4 h-4 transform group-open:rotate-180 transition-transform' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                                  <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M19 9l-7 7-7-7' />
                                </svg>
                              </summary>
                              <div className='mt-3 text-sm text-stone-600 dark:text-stone-400 ml-0'>
                                <div className='space-y-1'>
                                  <div><strong>C</strong>ontinue: 계속할 것</div>
                                  <div><strong>S</strong>top: 멈출 것</div>
                                  <div><strong>S</strong>tart: 새로 시작할 것</div>
                                </div>
                              </div>
                            </details>
                          </div>
                          
                          <div>
                            <details className='group cursor-pointer'>
                              <summary className='list-none inline-flex items-center space-x-2 text-primary dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-300 border-b border-primary dark:border-primary-400 hover:border-primary-800 dark:hover:border-primary-300 transition-colors'>
                                <strong>자유형</strong>
                                <svg className='w-4 h-4 transform group-open:rotate-180 transition-transform' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                                  <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M19 9l-7 7-7-7' />
                                </svg>
                              </summary>
                              <div className='mt-3 text-sm text-stone-600 dark:text-stone-400 ml-0'>
                                정해진 형식 없이 자유롭게 회고를 작성할 수 있는 템플릿
                              </div>
                            </details>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className='space-y-4'>
                    <div className='flex items-start space-x-4'>
                      <div className='flex-shrink-0 w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center font-semibold'>
                        4
                      </div>
                      <div>
                        <h3 className='font-semibold text-lg mb-2'>AI 초안 생성</h3>
                        <p className='text-stone-700 dark:text-stone-300 leading-relaxed'>
                          선택한 개발일지와 템플릿을 기반으로 AI가 회고 초안을 생성해줘요.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className='space-y-4'>
                    <div className='flex items-start space-x-4'>
                      <div className='flex-shrink-0 w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center font-semibold'>
                        5
                      </div>
                      <div>
                        <h3 className='font-semibold text-lg mb-2'>수정 & 제출</h3>
                        <p className='text-stone-700 dark:text-stone-300 leading-relaxed'>
                          보완하고 싶은 부분이 있으면 수정해도 좋아요. 이제 꾸준히 회고를 생성해 보세요!
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* 팀 회고는 이렇게 해보세요 */}
              <section className='space-y-6'>
              <h2 className='text-xl md:text-2xl font-semibold tracking-tight'>
                  팀 회고는 이렇게 해보세요
              </h2>
              <img
                src='/images/catHouse.png'
                alt='아직 준비 중'
                className='w-70 h-auto hidden sm:block'
              />
                <h3 className='text-lg md:text-xl font-semibold tracking-tight'>
                  팀 회고 서비스는 9월 1일 업데이트 예정이에요! 조금만 기다려주세요.
                </h3>
              </section>
            </div>
          ),
        },
        {
          key: 'finish' as StepKey,
          title: '마무리',
          content: (
            <div className='space-y-10 md:space-y-24'>
              {/* 오늘부터 이렇게 써보세요 */}
              <section className='space-y-3'>
                <h2 className='text-xl md:text-2xl font-semibold tracking-tight'>
                  오늘부터 이렇게 써보세요
                </h2>
                <ul className='list-disc pl-6 space-y-2 leading-relaxed'>
                  <li>
                    <strong>평일 저녁 5분</strong>: 로글 열기 → 질문 답변 →
                    저장!
                  </li>
                  <li>
                    <strong>주 1회(팀)</strong>: 팀 회고 폴더 생성 → 일지 선택 →
                    템플릿 회고!
                  </li>
                </ul>
              </section>

              {/* 스탬프 습관화 */}
              <section className='space-y-3'>
                <h2 className='text-xl md:text-2xl font-semibold tracking-tight'>
                  스탬프를 모으면서 일지 작성 습관을 만들어요
                </h2>
                <p className='leading-relaxed text-stone-700 dark:text-stone-300'>
                  개발일지를 완료하면 <strong>로그냥이</strong>가 도장을 찍어줄
                  거예요. 매일 도장을 모아 캘린더를 완성해 보세요.
                </p>
                <img
                  src='/images/catStampKwang.png'
                  alt='아직 준비 중'
                  className='w-70 h-auto hidden sm:block'
                />
              </section>

              {/* CTA */}
              <section className='space-y-3'>
                <h2 className='text-xl md:text-2xl font-semibold tracking-tight'>
                  이제 로글을 사용할 준비가 다 되었어요!
                </h2>
                <p className='leading-relaxed text-stone-700 dark:text-stone-300'>
                  로글과 함께 기록하는 습관을 만들어 보세요. 로글이 당신의{' '}
                  <strong>개발일지 메이트</strong>가 되어줄게요!
                </p>
                <div className='pt-2'>
                  <a
                    href='/'
                    className='inline-flex items-center gap-2 rounded-xl border border-stone-200 dark:border-stone-700 px-4 py-2 text-sm font-medium hover:bg-stone-50 dark:hover:bg-stone-900/30 transition'
                  >
                    로글 시작하기
                    <span aria-hidden>→</span>
                  </a>
                </div>
              </section>
            </div>
          ),
        },
      ] as const,
    []
  );

  const progress = ((activeIndex + 1) / sections.length) * 100;

  const goTo = (idx: number) => {
    const clamped = Math.max(0, Math.min(idx, sections.length - 1));
    setActiveIndex(clamped);
  };
  const goPrev = () => goTo(activeIndex - 1);
  const goNext = () => goTo(activeIndex + 1);

  return (
    <>
      <SEO
        title='사용자 가이드라인 | Loggle'
        description='로글의 사용자 가이드라인 페이지입니다.'
      />
      <div className='w-full h-screen flex bg-gradient-to-br from-gray-50 to-gray-100'>
        {/* 데스크톱 Sidebar */}
        <div className='hidden lg:block w-[14.875rem] flex-shrink-0'>
          <Sidebar />
        </div>

        {/* 모바일 Sidebar */}
        <MSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* 메인 컨텐츠 영역 */}
        <div className='flex-1 flex flex-col min-w-0'>
          {/* 헤더 */}
          <div className='sticky top-0 z-20 bg-white/80 backdrop-blur-sm border-b border-gray-200/50 px-4 lg:px-8 py-4'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-3'>
                <button
                  onClick={() => setIsSidebarOpen(true)}
                  className='lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200'
                  aria-label='메뉴 열기'
                >
                  <IoMdMenu className='w-6 h-6 text-gray-600' />
                </button>
                <h1 className='text-xl font-semibold text-gray-800 hidden sm:block'>
                  사용자 가이드라인
                </h1>
              </div>
              <div className='flex items-center gap-2'>
                <LogoutButton />
              </div>
            </div>
          </div>

          {/* 메인: 페이지 스크롤 허용, 카드 높이는 콘텐츠에 맞춤 */}
          <div className='flex-1 overflow-y-auto px-4 lg:px-8 py-6 space-y-6'>
            {/* 네비게이션 카드 */}
            <section className='relative bg-white rounded-2xl shadow-sm border border-gray-100 p-4'>
              {/* 진행바 */}
              <div className='h-1.5 w-full bg-gray-100 rounded-full overflow-hidden'>
                <div
                  className='h-full bg-primary transition-all duration-200'
                  style={{ width: `${progress}%` }}
                  aria-hidden
                />
              </div>

              {/* 스텝 네비 */}
              <nav className='mt-3 -mb-1 overflow-x-auto hide-scrollbar'>
                <ul className='flex items-center gap-2 min-w-max'>
                  {sections.map((s, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <li key={s.key} className='flex items-center'>
                        <button
                          type='button'
                          onClick={() => goTo(idx)}
                          className={[
                            'px-3 py-1.5 rounded-full text-sm transition-colors whitespace-nowrap',
                            isActive
                              ? 'bg-primary text-white shadow'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200',
                          ].join(' ')}
                          aria-current={isActive ? 'step' : undefined}
                        >
                          {idx + 1}. {s.title}
                        </button>
                        {idx < sections.length - 1 && (
                          <span className='mx-2 hidden sm:inline text-gray-300'>
                            ›
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </nav>

              {/* 이전/다음 버튼 (반응형 위치) */}
              <div className='mt-3 flex justify-end gap-2 md:mt-0 md:absolute md:right-4 md:bottom-3'>
                <button
                  type='button'
                  onClick={goPrev}
                  disabled={activeIndex === 0}
                  className='px-3 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors'
                >
                  이전
                </button>
                <button
                  type='button'
                  onClick={goNext}
                  disabled={activeIndex === sections.length - 1}
                  className='px-3 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors'
                >
                  다음
                </button>
              </div>
            </section>

            {/* 섹션: 콘텐츠 길이에 맞춰 자동 높이, 내부 스크롤 제거 */}
            <section>
              <div className='bg-white rounded-2xl shadow-sm border border-gray-100'>
                {/* 카드 헤더 */}
                <div className='px-6 pt-6 pb-3'>
                  <h2 className='text-lg font-medium text-gray-800 flex items-center gap-2'>
                    <span className='w-1 h-6 bg-stone-600 rounded-full' />
                    {sections[activeIndex].title}
                  </h2>
                </div>

                {/* 카드 본문: 내부 스크롤 삭제, 자동 높이 */}
                <div className='px-6 pb-6 break-words'>
                  <div className='prose prose-sm max-w-none text-gray-700'>
                    {sections[activeIndex].content}
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>

      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </>
  );
};

export default Guide;
