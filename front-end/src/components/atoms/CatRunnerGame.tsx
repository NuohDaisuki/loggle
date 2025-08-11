// src/components/CatRunnerGame.tsx
import { useEffect, useRef, useState } from 'react';

type Vec2 = { x: number; y: number };

interface CatRunnerGameProps {
  height?: number; // 캔버스 높이(px)
  gravity?: number; // 중력
  jumpVel?: number; // 점프 초기 속도(음수)
  baseSpeed?: number; // 기본 스크롤 속도
  spriteUrl?: string; // 고양이 스프라이트(선택, 가로 2프레임 가정)
  muted?: boolean; // (추후 효과음용)
  onGameOver?: (score: number, best: number) => void;
}

type GameState = 'idle' | 'playing' | 'gameover';

const rand = (min: number, max: number) => Math.random() * (max - min) + min;

export default function CatRunnerGame({
  height = 140,
  gravity = 0.45, // 약간 부드럽게
  jumpVel = -10.2, // 체공감 늘림
  baseSpeed = 3.6, // 기본 속도 낮춤
  spriteUrl, // '/cats/cat-runner.png' (가로 2프레임)
  muted = true,
  onGameOver,
}: CatRunnerGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const dprRef = useRef(1);
  const runningRef = useRef(false);

  const [gameState, setGameState] = useState<GameState>('idle');

  // 점수
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() =>
    Number(localStorage.getItem('cat-runner-best') || 0)
  );
  const scoreRef = useRef(0);

  // 엔터티
  const cat = useRef({
    pos: { x: 40, y: 0 } as Vec2,
    velY: 0,
    width: 32,
    height: 28,
    onGround: true,
    frame: 0,
    frameTimer: 0,
  });

  const groundY = useRef(0);
  const obstacles = useRef<Array<{ x: number; w: number; h: number }>>([]);
  const clouds = useRef<Array<{ x: number; y: number; v: number }>>([]);

  // 스프라이트(선택)
  const catImg = useRef<HTMLImageElement | null>(null);
  useEffect(() => {
    if (!spriteUrl) return;
    const img = new Image();
    img.src = spriteUrl;
    img.onload = () => (catImg.current = img);
  }, [spriteUrl]);

  // 캔버스 리사이즈 & DPR
  useEffect(() => {
    const resize = () => {
      const cvs = canvasRef.current;
      if (!cvs || !cvs.parentElement) return;
      const dpr = window.devicePixelRatio || 1;
      dprRef.current = dpr;
      const w = cvs.parentElement.clientWidth;
      cvs.width = Math.floor(w * dpr);
      cvs.height = Math.floor(height * dpr);
      cvs.style.width = `${w}px`;
      cvs.style.height = `${height}px`;
      groundY.current = Math.floor(height * 0.76);
    };
    resize();
    const ro = new ResizeObserver(resize);
    if (canvasRef.current?.parentElement)
      ro.observe(canvasRef.current.parentElement);
    window.addEventListener('orientationchange', resize);
    return () => {
      ro.disconnect();
      window.removeEventListener('orientationchange', resize);
    };
  }, [height]);

  // 입력(키보드)
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.key === ' ' || e.key === 'ArrowUp') {
        if (cat.current.onGround && gameState === 'playing') {
          cat.current.velY = jumpVel;
          cat.current.onGround = false;
        }
        // idle/gameover 상태에서 Space로 시작/재시작
        if (gameState !== 'playing') {
          startGame();
        }
      } else if (e.key === 'ArrowDown' && gameState === 'playing') {
        // 급강하
        cat.current.velY += 2.4;
      }
    };
    window.addEventListener('keydown', onDown);
    return () => window.removeEventListener('keydown', onDown);
  }, [gameState, jumpVel]);

  // 입력(마우스/터치) - 클릭/탭으로 점프 & 시작
  useEffect(() => {
    const onPointer = () => {
      if (gameState !== 'playing') {
        startGame();
      } else if (cat.current.onGround) {
        cat.current.velY = jumpVel;
        cat.current.onGround = false;
      }
    };
    const cvs = canvasRef.current;
    cvs?.addEventListener('pointerdown', onPointer);
    return () => cvs?.removeEventListener('pointerdown', onPointer);
  }, [gameState, jumpVel]);

  // 탭 비가시성 처리 (중복 RAF 방지)
  useEffect(() => {
    const onVis = () => {
      if (document.hidden || gameState !== 'playing') {
        stopLoop();
        runningRef.current = false;
      } else if (!rafRef.current) {
        runningRef.current = true;
        rafRef.current = requestAnimationFrame(loop);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [gameState]);

  // 언마운트 시 정리
  useEffect(() => {
    return () => stopLoop();
  }, []);

  const stopLoop = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const reset = () => {
    cat.current.pos.y = groundY.current - cat.current.height;
    cat.current.velY = 0;
    cat.current.onGround = true;
    cat.current.frame = 0;
    cat.current.frameTimer = 0;

    obstacles.current = [];
    clouds.current = [];
    spawnClouds();

    scoreRef.current = 0;
    setScore(0);
  };

  const startGame = () => {
    stopLoop(); // 기존 RAF 완전 종료
    reset(); // 상태 리셋
    setGameState('playing');
    runningRef.current = true;
    rafRef.current = requestAnimationFrame(loop); // 새 루프 하나만 시작
  };

  const retryGame = () => {
    startGame();
  };

  const spawnClouds = () => {
    clouds.current = new Array(3).fill(0).map(() => ({
      x: rand(0, 600),
      y: rand(10, height * 0.35),
      v: rand(0.28, 0.6),
    }));
  };

  const maybeSpawnObstacle = () => {
    const arr = obstacles.current;
    const last = arr[arr.length - 1];
    const minGap = 140 + Math.min(240, scoreRef.current * 0.12); // 점수↑ 간격↑
    const W = (canvasRef.current?.width || 0) / (dprRef.current || 1);

    if (!last || last.x < W - minGap) {
      const p = 0.016 + Math.min(0.01, scoreRef.current / 14000);
      if (Math.random() < p) {
        const type = Math.random();
        const w = type < 0.65 ? rand(16, 26) : rand(28, 44);
        const h = type < 0.65 ? rand(26, 38) : rand(18, 28);
        arr.push({ x: W + 10, w, h });
      }
    }
  };

  const collide = (
    a: { x: number; y: number; w: number; h: number },
    b: { x: number; y: number; w: number; h: number }
  ) =>
    !(a.x + a.w < b.x || b.x + b.w < a.x || a.y + a.h < b.y || b.y + b.h < a.y);

  const loop = () => {
    rafRef.current = requestAnimationFrame(loop);
    if (!runningRef.current) return;

    const cvs = canvasRef.current;
    const ctx = cvs?.getContext('2d');
    if (!cvs || !ctx) return;

    const dpr = dprRef.current;
    const W = cvs.width / dpr;
    const H = cvs.height / dpr;

    // 속도: 기본 + 점수비례 증가(상한)
    const s = baseSpeed + Math.min(4.5, scoreRef.current / 1400);

    // 고양이 물리
    cat.current.velY += gravity;
    cat.current.pos.y += cat.current.velY;
    if (cat.current.pos.y >= groundY.current - cat.current.height) {
      cat.current.pos.y = groundY.current - cat.current.height;
      cat.current.velY = 0;
      cat.current.onGround = true;
    } else {
      cat.current.onGround = false;
    }

    // 애니메이션 프레임
    cat.current.frameTimer += s * 0.5;
    if (cat.current.frameTimer > 6) {
      cat.current.frame = (cat.current.frame + 1) % 2;
      cat.current.frameTimer = 0;
    }

    // 장애물
    obstacles.current.forEach((o) => (o.x -= s));
    obstacles.current = obstacles.current.filter((o) => o.x + o.w > -20);
    maybeSpawnObstacle();

    // 구름
    clouds.current.forEach((c) => {
      c.x -= c.v;
      if (c.x < -60) {
        c.x = W + rand(0, 120);
        c.y = rand(10, H * 0.35);
        c.v = rand(0.28, 0.6);
      }
    });

    // 점수 (부드럽게 증가)
    scoreRef.current += Math.floor(s);
    // 화면 업데이트 빈도 줄이기
    if (scoreRef.current % 5 === 0) setScore(scoreRef.current);

    // 충돌判定
    const catBox = {
      x: cat.current.pos.x + 4,
      y: cat.current.pos.y + 2,
      w: cat.current.width - 8,
      h: cat.current.height - 4,
    };
    for (const o of obstacles.current) {
      const obBox = {
        x: o.x,
        y: groundY.current - o.h,
        w: o.w,
        h: o.h,
      };
      if (collide(catBox, obBox)) {
        // game over
        runningRef.current = false;
        stopLoop(); // ★ 중복 루프 방지
        const newBest = Math.max(best, scoreRef.current);
        setBest(newBest);
        localStorage.setItem('cat-runner-best', String(newBest));
        setGameState('gameover');
        onGameOver?.(scoreRef.current, newBest);
        return;
      }
    }

    // --- render ---
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, W, H);

    // 배경
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    // 구름
    ctx.fillStyle = '#e8eef7';
    clouds.current.forEach((c) => {
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 20, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // 땅
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, groundY.current + 0.5);
    ctx.lineTo(W, groundY.current + 0.5);
    ctx.stroke();

    // 장애물
    ctx.fillStyle = '#8b5cf6';
    obstacles.current.forEach((o) => {
      ctx.fillRect(o.x, groundY.current - o.h, o.w, o.h);
    });

    // 고양이
    const { x: cx, y: cy } = cat.current.pos;
    const cw = cat.current.width;
    const ch = cat.current.height;

    if (catImg.current) {
      // 가로 2프레임 스프라이트 시트
      const sx = (cat.current.frame * catImg.current.width) / 2;
      const sy = 0;
      const sw = catImg.current.width / 2;
      const sh = catImg.current.height;
      ctx.drawImage(catImg.current, sx, sy, sw, sh, cx, cy, cw, ch);
    } else {
      // 기본 도형
      ctx.fillStyle = '#1f2937';
      // 몸통
      ctx.fillRect(cx, cy + 8, cw, ch - 8);
      // 귀
      ctx.beginPath();
      ctx.moveTo(cx + 6, cy + 8);
      ctx.lineTo(cx + 12, cy);
      ctx.lineTo(cx + 18, cy + 8);
      ctx.closePath();
      ctx.fill();
      // 꼬리
      ctx.fillRect(cx + cw - 4, cy + 10, 6, 4);
    }

    // 점수
    ctx.fillStyle = '#9ca3af';
    ctx.font = '12px ui-sans-serif, system-ui, -apple-system';
    ctx.fillText(`SCORE ${scoreRef.current}`, W - 120, 16);
    ctx.fillText(`BEST  ${best}`, W - 120, 30);

    ctx.restore();
  };

  return (
    <div className='relative w-full'>
      <canvas ref={canvasRef} className='block w-full' />

      {/* 도움말 */}
      <div className='absolute bottom-1 left-2 text-[11px] text-gray-400 select-none'>
        Space/↑: 점프 · ↓: 급강하 · 클릭/탭: 점프
      </div>

      {/* 시작 화면 오버레이 */}
      {gameState === 'idle' && (
        <div className='absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center'>
          <div className='text-base text-gray-700 mb-4'>고양이 러너</div>
          <button
            onClick={startGame}
            className='px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:opacity-90 transition'
            type='button'
          >
            게임 시작
          </button>
        </div>
      )}

      {/* 게임오버 오버레이 */}
      {gameState === 'gameover' && (
        <div className='absolute inset-0 bg-white/85 backdrop-blur-sm flex flex-col items-center justify-center'>
          <div className='text-gray-700 text-sm mb-1'>게임 오버!</div>
          <div className='text-gray-800 text-base font-semibold mb-2'>
            SCORE {scoreRef.current} · BEST {best}
          </div>
          <div className='flex gap-2'>
            <button
              onClick={retryGame}
              className='px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:opacity-90 transition'
              type='button'
            >
              재시도
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
