import React, { useEffect, useRef, useState } from 'react';
import { ramenAudio } from '../audio/ramenAudio';
import { UI_COPY, type Language } from '../data/portfolioData';

const HIGH_SCORE_KEY = 'sezims_ramen_arcade_highscore';

interface Enemy {
  x: number;
  y: number;
  vx: number;
  kind: number;
  alive: boolean;
}

interface Bullet {
  x: number;
  y: number;
}

export const PlayableArcade: React.FC<{ lang: Language }> = ({ lang }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(HIGH_SCORE_KEY) || '0');
    } catch {
      return 0;
    }
  });
  const [gameState, setGameState] = useState<'ready' | 'playing' | 'gameover'>('ready');

  const controlsRef = useRef({ left: false, right: false, fire: false });
  const startTriggerRef = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;

    let playerX = W / 2;
    let bullets: Bullet[] = [];
    let enemies: Enemy[] = [];
    let currentScore = 0;
    let wave = 1;
    let cooldown = 0;
    let running = false;
    let rafId = 0;
    let lastTime = performance.now();

    const spawnWave = (waveNum: number) => {
      enemies = [];
      const cols = 6;
      const rows = 3;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          enemies.push({
            x: 56 + c * 54,
            y: 44 + r * 36,
            vx: (0.75 + waveNum * 0.16) * (r % 2 === 0 ? 1 : -1),
            kind: r,
            alive: true,
          });
        }
      }
    };

    const startGame = () => {
      playerX = W / 2;
      bullets = [];
      currentScore = 0;
      wave = 1;
      setScore(0);
      spawnWave(1);
      running = true;
      setGameState('playing');
      ramenAudio.playArcadeBlip(660, 0.1);
    };

    startTriggerRef.current = startGame;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.altKey || e.ctrlKey) return;
      if (e.key === ' ' && (e.target as HTMLElement)?.closest('button, a, input')) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') controlsRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') controlsRef.current.right = true;
      if (e.key === ' ' || e.key === 'ArrowUp') {
        e.preventDefault();
        controlsRef.current.fire = true;
        if (!running) startGame();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') controlsRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') controlsRef.current.right = false;
      if (e.key === ' ' || e.key === 'ArrowUp') controlsRef.current.fire = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const drawPixelBowl = (x: number, y: number, kind: number) => {
      const colors = ['#ff4d8d', '#22d3ee', '#fbbf24'];
      ctx.fillStyle = colors[kind % colors.length];
      ctx.fillRect(x - 13, y - 4, 26, 10);
      ctx.fillRect(x - 9, y + 6, 18, 4);
      ctx.fillStyle = '#fffbeb';
      ctx.fillRect(x - 8, y - 9, 16, 5);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x - 6, y - 1, 3, 3);
      ctx.fillRect(x + 3, y - 1, 3, 3);
    };

    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.fillStyle = '#070412';
      ctx.fillRect(0, 0, W, H);

      // Background star grid
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      for (let i = 0; i < 24; i++) {
        const sx = (i * 67) % W;
        const sy = ((i * 89 + now * 0.03) % (H - 20));
        ctx.fillRect(sx, sy, 2, 2);
      }

      if (running) {
        if (controlsRef.current.left) playerX -= 220 * dt;
        if (controlsRef.current.right) playerX += 220 * dt;
        playerX = Math.max(24, Math.min(W - 24, playerX));

        cooldown = Math.max(0, cooldown - dt);
        if (controlsRef.current.fire && cooldown <= 0) {
          bullets.push({ x: playerX, y: H - 36 });
          cooldown = 0.22;
          ramenAudio.playArcadeBlip(520, 0.06);
        }

        // Update bullets
        bullets = bullets
          .map((b) => ({ ...b, y: b.y - 340 * dt }))
          .filter((b) => b.y > -10);

        // Update enemies
        let hitEdge = false;
        enemies.forEach((en) => {
          if (!en.alive) return;
          en.x += en.vx * 60 * dt;
          if (en.x < 24 || en.x > W - 24) hitEdge = true;
        });

        if (hitEdge) {
          enemies.forEach((en) => {
            en.vx *= -1;
            en.y += 14;
          });
        }

        // Collisions
        for (const b of bullets) {
          for (const en of enemies) {
            if (en.alive && Math.abs(b.x - en.x) < 16 && Math.abs(b.y - en.y) < 14) {
              en.alive = false;
              b.y = -100;
              currentScore += 100;
              setScore(currentScore);
              ramenAudio.playArcadeBlip(880, 0.07);
            }
          }
        }

        const aliveCount = enemies.filter((e) => e.alive).length;
        if (aliveCount === 0) {
          wave += 1;
          spawnWave(wave);
          ramenAudio.playArcadeBlip(1046, 0.14);
        }

        const breached = enemies.some((e) => e.alive && e.y > H - 46);
        if (breached) {
          running = false;
          setGameState('gameover');
          ramenAudio.playArcadeBlip(180, 0.25);
          setHighScore((prev) => {
            const next = Math.max(prev, currentScore);
            try {
              localStorage.setItem(HIGH_SCORE_KEY, String(next));
            } catch {
              // ignore storage errors
            }
            return next;
          });
        }
      }

      // Draw enemies
      enemies.forEach((en) => {
        if (en.alive) drawPixelBowl(en.x, en.y, en.kind);
      });

      // Draw bullets
      ctx.fillStyle = '#fde047';
      bullets.forEach((b) => {
        ctx.fillRect(b.x - 2, b.y - 8, 4, 12);
      });

      // Draw player ship
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(playerX - 18, H - 26, 36, 10);
      ctx.fillStyle = '#cffafe';
      ctx.fillRect(playerX - 4, H - 34, 8, 8);

      // Scanlines
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      for (let y = 0; y < H; y += 4) {
        ctx.fillRect(0, y, W, 1);
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-mono-tech text-slate-300">
        <span>
          {UI_COPY.arcadeScore[lang]}: {String(score).padStart(5, '0')}
        </span>
        <span className="text-amber-300">
          {UI_COPY.arcadeHiScore[lang]}: {String(highScore).padStart(5, '0')}
        </span>
      </div>

      <div className="relative overflow-hidden rounded-lg border border-purple-400/30 bg-[#070412]">
        <canvas
          ref={canvasRef}
          width={400}
          height={290}
          className="block w-full h-auto"
        />

        {gameState !== 'playing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#070412]/80 p-4 text-center">
            <p className="font-display text-xl font-bold text-amber-300">
              {gameState === 'ready' ? 'RAMEN INVADERS' : UI_COPY.arcadeGameOver[lang]}
            </p>
            <p className="mt-1 text-xs text-slate-300">
              {gameState === 'ready'
                ? UI_COPY.arcadeReadyHint[lang]
                : `${UI_COPY.arcadeFinalScore[lang]}: ${score}`}
            </p>
            <button
              type="button"
              onClick={() => startTriggerRef.current()}
              className="mt-4 rounded-md bg-purple-500 px-5 py-2 font-mono-tech text-xs font-semibold text-white transition-colors hover:bg-purple-400 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {gameState === 'ready' ? UI_COPY.arcadeInsertCoin[lang] : UI_COPY.arcadePlayAgain[lang]}
            </button>
          </div>
        )}
      </div>

      {/* Touch / Mouse Controls */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onPointerCancel={() => { controlsRef.current = {left:false,right:false,fire:false}; }}
          onPointerDown={() => {
            controlsRef.current.left = true;
          }}
          onPointerUp={() => {
            controlsRef.current.left = false;
          }}
          onPointerLeave={() => {
            controlsRef.current.left = false;
          }}
          className="rounded-md border border-white/15 bg-white/5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 active:bg-white/20 cursor-pointer"
        >
          {UI_COPY.arcadeLeft[lang]}
        </button>
        <button
          type="button"
          onPointerCancel={() => { controlsRef.current = {left:false,right:false,fire:false}; }}
          onPointerDown={() => {
            controlsRef.current.fire = true;
            if (gameState !== 'playing') startTriggerRef.current();
          }}
          onPointerUp={() => {
            controlsRef.current.fire = false;
          }}
          onPointerLeave={() => {
            controlsRef.current.fire = false;
          }}
          className="rounded-md bg-pink-600 py-2 text-xs font-semibold text-white hover:bg-pink-500 active:bg-pink-700 cursor-pointer"
        >
          {UI_COPY.arcadeFire[lang]}
        </button>
        <button
          type="button"
          onPointerCancel={() => { controlsRef.current = {left:false,right:false,fire:false}; }}
          onPointerDown={() => {
            controlsRef.current.right = true;
          }}
          onPointerUp={() => {
            controlsRef.current.right = false;
          }}
          onPointerLeave={() => {
            controlsRef.current.right = false;
          }}
          className="rounded-md border border-white/15 bg-white/5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 active:bg-white/20 cursor-pointer"
        >
          {UI_COPY.arcadeRight[lang]}
        </button>
      </div>
    </div>
  );
};
