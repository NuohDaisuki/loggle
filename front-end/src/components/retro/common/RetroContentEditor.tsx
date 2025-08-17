import React from 'react';
import type {
  RetroTemplate,
  AIRetroContent,
  KPTContent,
  TILContent,
  CSSContent,
  NONETextContent,
  NONEQAContent,
} from '@/types/retro';

// 타입 가드 함수들 (컴포넌트 내부에서만 사용)
const isKPTContent = (content: AIRetroContent): content is KPTContent => {
  return 'keep' in content && 'problem' in content && 'try' in content;
};

const isTILContent = (content: AIRetroContent): content is TILContent => {
  return 'today' in content && 'insight' in content && 'learned' in content;
};

const isCSSContent = (content: AIRetroContent): content is CSSContent => {
  return 'continue' in content && 'stop' in content && 'start' in content;
};

const isNONETextContent = (
  content: AIRetroContent
): content is NONETextContent => {
  return 'text' in content;
};

const isNONEQAContent = (content: AIRetroContent): content is NONEQAContent => {
  return 'Q1' in content && 'A1' in content;
};

interface RetroContentEditorProps {
  template: RetroTemplate;
  content: AIRetroContent | null;
  onContentChange: (field: string, value: string) => void;
}

export const RetroContentEditor: React.FC<RetroContentEditorProps> = ({
  template,
  content,
  onContentChange,
}) => {
  if (!content) return null;

  // 공통 textarea 스타일
  const baseTextareaClass =
    'w-full h-24 p-4 border border-base-muted rounded-lg resize-none outline-none focus:ring-2 focus:ring-primary-20 focus:border-primary whitespace-pre-wrap';
  const largeTextareaClass =
    'w-full h-32 p-4 border border-base-muted rounded-lg resize-none outline-none focus:ring-2 focus:ring-primary-20 focus:border-primary whitespace-pre-wrap';

  // 미리보기 컴포넌트
  const PreviewSection: React.FC<{ content: string; bulletColor?: string }> = ({
    content,
    bulletColor = 'text-primary',
  }) => (
    <div className='mb-2 p-3 bg-gray-50 rounded-lg text-sm'>
      <div className='text-gray-600 mb-1'>미리보기:</div>
      <div className='whitespace-pre-wrap'>
        {content
          ?.split('\n')
          .filter((line) => line.trim())
          .map((line, index) => (
            <div key={index} className='flex items-start mb-1'>
              <span className={`${bulletColor} font-bold mr-2 mt-0.5`}>•</span>
              <span className='flex-1'>{line}</span>
            </div>
          ))}
      </div>
    </div>
  );

  const renderKPTContent = (kptContent: KPTContent) => (
    <div className='space-y-6'>
      <div>
        <label className='block text-base font-medium text-base-foreground mb-3'>
          Keep (계속할 것)
        </label>
        <PreviewSection
          content={kptContent.keep || ''}
          bulletColor='text-green-500'
        />
        <textarea
          value={kptContent.keep || ''}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            onContentChange('keep', e.target.value)
          }
          className={baseTextareaClass}
          placeholder='잘했던 점을 한 줄씩 입력하세요 (각 줄마다 자동으로 • 표시됩니다)'
        />
      </div>
      <div>
        <label className='block text-base font-medium text-base-foreground mb-3'>
          Problem (문제점)
        </label>
        <PreviewSection
          content={kptContent.problem || ''}
          bulletColor='text-red-500'
        />
        <textarea
          value={kptContent.problem || ''}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            onContentChange('problem', e.target.value)
          }
          className={baseTextareaClass}
          placeholder='개선이 필요한 문제점을 한 줄씩 입력하세요'
        />
      </div>
      <div>
        <label className='block text-base font-medium text-base-foreground mb-3'>
          Try (시도할 것)
        </label>
        <PreviewSection
          content={kptContent.try || ''}
          bulletColor='text-blue-500'
        />
        <textarea
          value={kptContent.try || ''}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            onContentChange('try', e.target.value)
          }
          className={baseTextareaClass}
          placeholder='앞으로 시도해볼 점을 한 줄씩 입력하세요'
        />
      </div>
    </div>
  );

  const renderTILContent = (tilContent: TILContent) => (
    <div className='space-y-6'>
      <div>
        <label className='block text-base font-medium text-base-foreground mb-3'>
          Today (오늘 한 일)
        </label>
        <PreviewSection content={tilContent.today || ''} />
        <textarea
          value={tilContent.today || ''}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            onContentChange('today', e.target.value)
          }
          className={baseTextareaClass}
          placeholder='오늘 한 일을 한 줄씩 입력하세요'
        />
      </div>
      <div>
        <label className='block text-base font-medium text-base-foreground mb-3'>
          Insight (깨달은 점)
        </label>
        <PreviewSection content={tilContent.insight || ''} />
        <textarea
          value={tilContent.insight || ''}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            onContentChange('insight', e.target.value)
          }
          className={baseTextareaClass}
          placeholder='깨달은 점을 한 줄씩 입력하세요'
        />
      </div>
      <div>
        <label className='block text-base font-medium text-base-foreground mb-3'>
          Learned (배운 것)
        </label>
        <PreviewSection content={tilContent.learned || ''} />
        <textarea
          value={tilContent.learned || ''}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            onContentChange('learned', e.target.value)
          }
          className={baseTextareaClass}
          placeholder='새로 배운 것을 한 줄씩 입력하세요'
        />
      </div>
    </div>
  );

  const renderCSSContent = (cssContent: CSSContent) => (
    <div className='space-y-6'>
      <div>
        <label className='block text-base font-medium text-base-foreground mb-3'>
          Continue (계속할 것)
        </label>
        <PreviewSection
          content={cssContent.continue || ''}
          bulletColor='text-green-500'
        />
        <textarea
          value={cssContent.continue || ''}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            onContentChange('continue', e.target.value)
          }
          className={baseTextareaClass}
          placeholder='계속 유지할 것들을 한 줄씩 입력하세요'
        />
      </div>
      <div>
        <label className='block text-base font-medium text-base-foreground mb-3'>
          Stop (중단할 것)
        </label>
        <PreviewSection
          content={cssContent.stop || ''}
          bulletColor='text-red-500'
        />
        <textarea
          value={cssContent.stop || ''}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            onContentChange('stop', e.target.value)
          }
          className={baseTextareaClass}
          placeholder='중단할 것들을 한 줄씩 입력하세요'
        />
      </div>
      <div>
        <label className='block text-base font-medium text-base-foreground mb-3'>
          Start (시작할 것)
        </label>
        <PreviewSection
          content={cssContent.start || ''}
          bulletColor='text-blue-500'
        />
        <textarea
          value={cssContent.start || ''}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            onContentChange('start', e.target.value)
          }
          className={baseTextareaClass}
          placeholder='새로 시작할 것들을 한 줄씩 입력하세요'
        />
      </div>
    </div>
  );

  const renderNONETextContent = (noneContent: NONETextContent) => (
    <div>
      <label className='block text-base font-medium text-base-foreground mb-3'>
        자유 회고
      </label>
      <textarea
        value={noneContent.text || ''}
        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
          onContentChange('text', e.target.value)
        }
        className={largeTextareaClass}
        placeholder='자유롭게 회고 내용을 입력하세요...'
      />
    </div>
  );

  const renderNONEQAContent = (qaContent: NONEQAContent) => {
    const questions: (keyof Pick<NONEQAContent, 'Q1' | 'Q2' | 'Q3'>)[] = [
      'Q1',
      'Q2',
      'Q3',
    ];
    const answers: (keyof Pick<NONEQAContent, 'A1' | 'A2' | 'A3'>)[] = [
      'A1',
      'A2',
      'A3',
    ];

    return (
      <div className='space-y-6'>
        {questions.map((qKey, index) => (
          <div key={index}>
            <div className='mb-3'>
              <label className='block text-base font-medium text-base-foreground mb-2'>
                질문 {index + 1}
              </label>
              <input
                type='text'
                value={qaContent[qKey] || ''}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  onContentChange(qKey, e.target.value)
                }
                className='w-full p-3 border border-base-muted rounded-lg outline-none focus:ring-2 focus:ring-primary-20 focus:border-primary'
                placeholder={`질문 ${index + 1}을 입력하세요...`}
              />
            </div>
            <div>
              <label className='block text-base font-medium text-base-foreground mb-2'>
                답변 {index + 1}
              </label>
              <textarea
                value={qaContent[answers[index]] || ''}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                  onContentChange(answers[index], e.target.value)
                }
                className={baseTextareaClass}
                placeholder={`질문 ${index + 1}에 대한 답변을 입력하세요...`}
              />
            </div>
          </div>
        ))}
      </div>
    );
  };

  // 템플릿과 타입 가드를 사용한 렌더링
  // 백엔드에서 template은 대문자, content keys는 소문자로 오므로 통일
  const normalizedTemplate = template.toLowerCase();
  
  switch (normalizedTemplate) {
    case 'kpt':
      if (isKPTContent(content)) {
        return renderKPTContent(content);
      }
      // console.log('KPT 템플릿이지만 타입 가드 실패 - content:', content);
      break;
    case 'til':
      if (isTILContent(content)) {
        return renderTILContent(content);
      }
      // console.log('TIL 템플릿이지만 타입 가드 실패 - content:', content);
      break;
    case 'css':
      if (isCSSContent(content)) {
        return renderCSSContent(content);
      }
      // console.log('CSS 템플릿이지만 타입 가드 실패 - content:', content);
      break;
    case 'none':
      if (isNONETextContent(content)) {
        return renderNONETextContent(content);
      } else if (isNONEQAContent(content)) {
        return renderNONEQAContent(content);
      }
      // console.log('NONE 템플릿이지만 타입 가드 실패 - content:', content);
      break;
    default:
      // console.log('알 수 없는 템플릿:', template, '정규화된 템플릿:', normalizedTemplate);
      return null;
  }

  return null;
};
