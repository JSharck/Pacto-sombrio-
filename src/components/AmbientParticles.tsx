import React, {useEffect, useRef} from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
}

const FIELD_PALETTES: Record<string, string[]> = {
  'lua-de-sangue': ['#ff3355', '#ff758f', '#8a0e28'],
  'floresta-sussurrante': ['#4ade80', '#a7f3d0', '#15803d'],
  'vulcao-cinzento': ['#ff6a1f', '#ffd166', '#ef4444'],
  'santuario-lunar': ['#bae6fd', '#e0f2fe', '#7dd3fc'],
  'cripta-esquecida': ['#6ee7b7', '#99f6e4', '#34d399'],
  'tempestade-arcana': ['#38bdf8', '#a855f7', '#e0f2fe'],
  'abismo-sombrio': ['#a855f7', '#6d28d9', '#f43f5e'],
  'forja-infernal': ['#fbbf24', '#f97316', '#fde68a'],
  default: ['#c084fc', '#d4af5a', '#f43f5e'],
};

export const AmbientParticles: React.FC<{campo: string | null}> = ({campo}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const palette = FIELD_PALETTES[campo || 'default'] || FIELD_PALETTES.default;
    const count = campo ? 44 : 26;

    const makeParticle = (randomY = false): Particle => {
      const maxLife = 180 + Math.random() * 240;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + 10,
        vx: (Math.random() - 0.5) * (campo === 'tempestade-arcana' ? 1.1 : 0.45),
        vy: -(0.28 + Math.random() * (campo === 'vulcao-cinzento' || campo === 'forja-infernal' ? 1.1 : 0.55)),
        r: 1 + Math.random() * 2.2,
        alpha: 0.25 + Math.random() * 0.55,
        life: randomY ? Math.random() * maxLife : 0,
        maxLife,
        color: palette[(Math.random() * palette.length) | 0],
      };
    };

    const particles: Particle[] = Array.from({length: count}, () => makeParticle(true));

    const tick = () => {
      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx + Math.sin(p.life * 0.03 + i) * 0.18;
          p.y += p.vy;
          p.life++;
          if (p.life >= p.maxLife || p.y < -15 || p.x < -15 || p.x > width + 15) {
            particles[i] = makeParticle(false);
            continue;
          }
          const fade = Math.sin((p.life / p.maxLife) * Math.PI);
          ctx.globalAlpha = p.alpha * fade;
          ctx.fillStyle = p.color;
          ctx.shadowBlur = p.r * 4;
          ctx.shadowColor = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [campo]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[2] h-full w-full"
    />
  );
};
