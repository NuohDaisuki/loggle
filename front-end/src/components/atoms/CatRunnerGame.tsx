// src/components/CatRunnerGame.tsx
import { useEffect, useRef, useState } from 'react';

type Vec2 = { x: number; y: number };

interface CatRunnerGameProps {
  height?: number;
  gravity?: number;
  jumpVel?: number;
  baseSpeed?: number;
  spriteUrl?: string; // 가로 2프레임 스프라이트 시트
  muted?: boolean;
  onGameOver?: (score: number, best: number) => void;
}

type GameState = 'idle' | 'playing' | 'gameover';

const rand = (min: number, max: number) => Math.random() * (max - min) + min;

export default function CatRunnerGame({
  height = 140,
  gravity = 0.45,
  jumpVel = -10.2,
  baseSpeed = 3.6,
  spriteUrl = '/images/catRunnerImg.png', // public/images 폴더 기준 경로
  onGameOver,
}: CatRunnerGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const dprRef = useRef(1);
  const runningRef = useRef(false);

  const [gameState, setGameState] = useState<GameState>('idle');
  const [, setScore] = useState(0);
  const [best, setBest] = useState<number>(() =>
    Number(localStorage.getItem('cat-runner-best') || 0)
  );
  const scoreRef = useRef(0);

  const cat = useRef({
    pos: { x: 40, y: 0 } as Vec2,
    velY: 0,
    onGround: true,
    frame: 0,
    frameTimer: 0,
  });

  const groundY = useRef(0);
  const obstacles = useRef<Array<{ x: number; w: number; h: number }>>([]);
  const clouds = useRef<Array<{ x: number; y: number; v: number }>>([]);

  const catImg = useRef<HTMLImageElement | null>(null);
  useEffect(() => {
    if (!spriteUrl) return;
    const img = new Image();
    img.src = spriteUrl;
    img.onload = () => (catImg.current = img);
  }, [spriteUrl]);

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

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.key === ' ' || e.key === 'ArrowUp') {
        if (cat.current.onGround && gameState === 'playing') {
          cat.current.velY = jumpVel;
          cat.current.onGround = false;
        }
        if (gameState !== 'playing') startGame();
      } else if (e.key === 'ArrowDown' && gameState === 'playing') {
        cat.current.velY += 2.4;
      }
    };
    window.addEventListener('keydown', onDown);
    return () => window.removeEventListener('keydown', onDown);
  }, [gameState, jumpVel]);

  useEffect(() => {
    const onPointer = () => {
      if (gameState !== 'playing') startGame();
      else if (cat.current.onGround) {
        cat.current.velY = jumpVel;
        cat.current.onGround = false;
      }
    };
    const cvs = canvasRef.current;
    cvs?.addEventListener('pointerdown', onPointer);
    return () => cvs?.removeEventListener('pointerdown', onPointer);
  }, [gameState, jumpVel]);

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
    cat.current.pos.y = groundY.current - 40; // 기본 높이 변경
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
    stopLoop();
    reset();
    setGameState('playing');
    runningRef.current = true;
    rafRef.current = requestAnimationFrame(loop);
  };

  const retryGame = () => startGame();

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
    const minGap = 140 + Math.min(240, scoreRef.current * 0.12);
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

    const s = baseSpeed + Math.min(4.5, scoreRef.current / 1400);

    cat.current.velY += gravity;
    cat.current.pos.y += cat.current.velY;
    if (cat.current.pos.y >= groundY.current - 40) {
      cat.current.pos.y = groundY.current - 40;
      cat.current.velY = 0;
      cat.current.onGround = true;
    } else {
      cat.current.onGround = false;
    }

    // 🔹 프레임 전환 속도 느리게 (기존 0.5 → 0.25, 조건 6 → 12)
    cat.current.frameTimer += s * 0.25;
    if (cat.current.frameTimer > 12) {
      cat.current.frame = (cat.current.frame + 1) % 2;
      cat.current.frameTimer = 0;
    }

    obstacles.current.forEach((o) => (o.x -= s));
    obstacles.current = obstacles.current.filter((o) => o.x + o.w > -20);
    maybeSpawnObstacle();

    clouds.current.forEach((c) => {
      c.x -= c.v;
      if (c.x < -60) {
        c.x = W + rand(0, 120);
        c.y = rand(10, H * 0.35);
        c.v = rand(0.28, 0.6);
      }
    });

    scoreRef.current += Math.floor(s);
    if (scoreRef.current % 5 === 0) setScore(scoreRef.current);

    const catBox = {
      x: cat.current.pos.x + 4,
      y: cat.current.pos.y + 2,
      w: 32 - 8,
      h: 28 - 4,
    };
    for (const o of obstacles.current) {
      const obBox = {
        x: o.x,
        y: groundY.current - o.h,
        w: o.w,
        h: o.h,
      };
      if (collide(catBox, obBox)) {
        runningRef.current = false;
        stopLoop();
        const newBest = Math.max(best, scoreRef.current);
        setBest(newBest);
        localStorage.setItem('cat-runner-best', String(newBest));
        setGameState('gameover');
        onGameOver?.(scoreRef.current, newBest);
        return;
      }
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, W, H);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#e8eef7';
    clouds.current.forEach((c) => {
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 20, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, groundY.current + 0.5);
    ctx.lineTo(W, groundY.current + 0.5);
    ctx.stroke();

    ctx.fillStyle = '#8b5cf6';
    obstacles.current.forEach((o) => {
      ctx.fillRect(o.x, groundY.current - o.h, o.w, o.h);
    });

    const { x: cx, y: cy } = cat.current.pos;

    if (catImg.current) {
      const frameCount = 2;
      const sw = catImg.current.width / frameCount;
      const sh = catImg.current.height;
      const sx = cat.current.frame * sw;
      const sy = 0;

      const targetHeight = 40; // 원하는 높이
      const targetWidth = (sw / sh) * targetHeight; // 비율 유지

      ctx.drawImage(
        catImg.current,
        sx,
        sy,
        sw,
        sh,
        cx,
        cy,
        targetWidth,
        targetHeight
      );
    } else {
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(cx, cy + 8, 32, 20);
      ctx.beginPath();
      ctx.moveTo(cx + 6, cy + 8);
      ctx.lineTo(cx + 12, cy);
      ctx.lineTo(cx + 18, cy + 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(cx + 28, cy + 10, 6, 4);
    }

    ctx.fillStyle = '#9ca3af';
    ctx.font = '12px ui-sans-serif, system-ui, -apple-system';
    ctx.fillText(`SCORE ${scoreRef.current}`, W - 120, 16);

    ctx.restore();
  };

  return (
    <div className='relative w-full'>
      <canvas ref={canvasRef} className='block w-full' />
      <div className='absolute bottom-1 left-2 text-[11px] text-gray-400 select-none'>
        Space/↑: 점프 · ↓: 급강하 · 클릭/탭: 점프
      </div>
      {gameState === 'idle' && (
        <div className='absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center'>
          <div className='text-base text-gray-700 mb-4'>
            기다리는 동안 고양이 러너 게임 한 판 어때요?
          </div>
          <button
            onClick={startGame}
            className='px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:opacity-90 transition'
            type='button'
          >
            게임 시작
          </button>
        </div>
      )}
      {gameState === 'gameover' && (
        <div className='absolute inset-0 bg-white/85 backdrop-blur-sm flex flex-col items-center justify-center'>
          <div className='text-gray-700 text-sm mb-1'>게임 오버!</div>
          <div className='text-gray-800 text-base font-semibold mb-2'>
            SCORE {scoreRef.current}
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
