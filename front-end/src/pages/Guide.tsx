// src/pages/Guide.tsx
import { useEffect, useRef, useState } from 'react';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '@/components/SEO';
import { IoMdMenu } from 'react-icons/io';
import LogoutButton from '@/components/atoms/LogoutButton';

type StepKey = 'intro' | 'what' | 'write' | 'retro' | 'finish';

const Guide = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // 가로 스크롤 컨테이너
  const scrollerRef = useRef<HTMLDivElement>(null);

  // 각 슬라이드 refs
  const introRef = useRef<HTMLElement>(null);
  const whatRef = useRef<HTMLElement>(null);
  const writeRef = useRef<HTMLElement>(null);
  const retroRef = useRef<HTMLElement>(null);
  const finishRef = useRef<HTMLElement>(null);

  type SectionRef = React.MutableRefObject<HTMLElement | null>;
  const sections: Array<{ key: StepKey; title: string; ref: SectionRef }> = [
    { key: 'intro', title: '들어가며', ref: introRef },
    { key: 'what', title: '로글이 뭐야?', ref: whatRef },
    { key: 'write', title: '개발일지를 써보자', ref: writeRef },
    { key: 'retro', title: '회고를 해보자', ref: retroRef },
    { key: 'finish', title: '마무리', ref: finishRef },
  ];

  // 현재 인덱스 + 진행도
  const [activeIndex, setActiveIndex] = useState(0);
  const progress = ((activeIndex + 1) / sections.length) * 100;

  // 스크롤 시 활성 섹션 갱신
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const { scrollLeft, clientWidth } = scroller;
        const idx = Math.round(scrollLeft / Math.max(clientWidth, 1));
        if (idx !== activeIndex) setActiveIndex(idx);
        ticking = false;
      });
    };

    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', onScroll);
  }, [activeIndex]);

  // 특정 인덱스로 이동 (정확히 한 화면씩)
  const goTo = (index: number) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const clamped = Math.max(0, Math.min(index, sections.length - 1));
    scroller.scrollTo({
      left: clamped * scroller.clientWidth,
      behavior: 'smooth',
    });
  };

  const goPrev = () => goTo(activeIndex - 1);
  const goNext = () => goTo(activeIndex + 1);

  // 키보드 화살표 네비
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex]);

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

          {/* 메인 콘텐츠 */}
          <div className='flex-1 overflow-y-auto px-4 lg:px-8 py-6 space-y-6'>
            {/* 네비게이션 (섹션 위) */}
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
              <nav className='mt-3 -mb-1 overflow-x-auto'>
                <ul className='flex items-center gap-2 min-w-max'>
                  {sections.map((s, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <li key={s.key} className='flex items-center'>
                        <button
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

              {/* 이전/다음 버튼 - 네비게이션 카드 우측 하단 */}
              <div className='absolute right-4 bottom-3 flex items-center gap-2'>
                <button
                  onClick={goPrev}
                  disabled={activeIndex === 0}
                  className='px-3 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors'
                >
                  이전
                </button>
                <button
                  onClick={goNext}
                  disabled={activeIndex === sections.length - 1}
                  className='px-3 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors'
                >
                  다음
                </button>
              </div>
            </section>

            {/* 가로 캐러셀 섹션 */}
            <section>
              <div
                ref={scrollerRef}
                className='w-full overflow-x-auto snap-x snap-mandatory scroll-smooth hide-scrollbar'
                style={{ scrollbarWidth: 'none' }}
              >
                <div className='flex w-full'>
                  {/* 들어가며 */}
                  <article
                    ref={introRef}
                    data-key='intro'
                    id='intro'
                    className='snap-start snap-always shrink-0 min-w-full'
                  >
                    <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6 min-h-[60vh]'>
                      <h2 className='text-lg font-medium text-gray-800 mb-4 flex items-center gap-2'>
                        <div className='w-1 h-6 bg-stone-600 rounded-full' />
                        들어가며
                      </h2>
                      <p className='text-gray-700 leading-relaxed'>
                        로글(Loggle)에 오신 걸 환영합니다. 이 가이드는 로글을
                        빠르게 이해하고, 개발일지를 효율적으로 쓰고 회고까지
                        마무리할 수 있도록 안내합니다.
                      </p>
                      <p className='text-gray-700 leading-relaxed'>
                        가이드라인에 넣으면 좋은 내용
                      </p>
                      <p className='text-gray-700 leading-relaxed'>
                        가이드라인에 넣으면 좋은 내용 우리 서비스를 더 잘
                        사용하기 위한 팁! (1) 하나의 커밋에 너무 많은 양이
                        들어가면 ai가 질문 주지 못해요.
                      </p>
                      <p>
                        좋은 질문을 받기 위해서는 작업내용별로 커밋 내용을
                        상세히 적어주면 좋아요. =작업내용을 최대한 상세히 나누어
                        커밋해주세요
                      </p>
                    </div>
                  </article>

                  {/* 로글이 뭐야? */}
                  <article
                    ref={whatRef}
                    data-key='what'
                    id='what'
                    className='snap-start snap-always shrink-0 min-w-full'
                  >
                    <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6 min-h-[60vh]'>
                      <h2 className='text-lg font-medium text-gray-800 mb-4 flex items-center gap-2'>
                        <div className='w-1 h-6 bg-stone-600 rounded-full' />
                        로글이 뭐야?
                      </h2>
                      <p className='text-gray-700 leading-relaxed'>
                        로글은 개발 흐름을 기록하고 팀/개인의 학습을 가속하는
                        개발일지 플랫폼입니다. 프로젝트별로 로그를 남기고,
                        태그/검색/즐겨찾기/요약을 통해 지식의 재사용성을
                        높입니다.
                      </p>
                    </div>
                  </article>

                  {/* 개발일지를 써보자 */}
                  <article
                    ref={writeRef}
                    data-key='write'
                    id='write'
                    className='snap-start snap-always shrink-0 min-w-full'
                  >
                    <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6 min-h-[60vh]'>
                      <h2 className='text-lg font-medium text-gray-800 mb-4 flex items-center gap-2'>
                        <div className='w-1 h-6 bg-stone-600 rounded-full' />
                        개발일지를 써보자
                      </h2>
                      <ul className='list-disc pl-6 text-gray-700 space-y-2'>
                        <li>
                          오늘 해결한 문제와 시도한 방법을 간단히 정리합니다.
                        </li>
                        <li>스크린샷/코드 조각/레퍼런스 링크를 첨부합니다.</li>
                        <li>핵심 태그를 달아 추후 검색 가능성을 높입니다.</li>
                      </ul>
                    </div>
                  </article>

                  {/* 회고를 해보자 */}
                  <article
                    ref={retroRef}
                    data-key='retro'
                    id='retro'
                    className='snap-start snap-always shrink-0 min-w-full'
                  >
                    <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6 min-h-[60vh]'>
                      <h2 className='text-lg font-medium text-gray-800 mb-4 flex items-center gap-2'>
                        <div className='w-1 h-6 bg-stone-600 rounded-full' />
                        회고를 해보자
                      </h2>
                      <p className='text-gray-700 leading-relaxed mb-3'>
                        일정 주기로 로그를 묶어 회고를 진행하면 학습이
                        정착됩니다.
                      </p>
                      <ul className='list-disc pl-6 text-gray-700 space-y-2'>
                        <li>
                          잘한 점 / 아쉬운 점 / 다음 액션을 명확히 기록합니다.
                        </li>
                        <li>
                          반복되는 이슈를 태그 기준으로 탐색해 근본 원인을
                          찾습니다.
                        </li>
                        <li>결정/합의는 별도로 정리해 팀과 공유합니다.</li>
                      </ul>
                    </div>
                  </article>

                  {/* 마무리 */}
                  <article
                    ref={finishRef}
                    data-key='finish'
                    id='finish'
                    className='snap-start snap-always shrink-0 min-w-full'
                  >
                    <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6 min-h-[60vh]'>
                      <h2 className='text-lg font-medium text-gray-800 mb-4 flex items-center gap-2'>
                        <div className='w-1 h-6 bg-stone-600 rounded-full' />
                        마무리
                      </h2>
                      <p className='text-gray-700 leading-relaxed'>
                        이제 로글의 기본 흐름을 이해했습니다. 바로 프로젝트에서
                        개발일지를 작성하고, 회고로 인사이트를 정리해보세요.
                        상단 네비로 원하는 섹션을 빠르게 이동할 수 있어요.
                      </p>
                    </div>
                  </article>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* 스크롤바 숨김 유틸 */}
      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </>
  );
};

export default Guide;
