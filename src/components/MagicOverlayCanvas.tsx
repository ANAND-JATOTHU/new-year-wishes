import { useEffect, useRef } from 'react';
import { soundEngine } from '../audio/soundEngine';

interface MagicOverlayCanvasProps {
  fireworkTrigger: number;
  houseColor?: string;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  size: number;
  color: string;
  decay: number;
}

const SPELL_PALETTE = ['#f5c451', '#7dd3fc', '#f87171', '#34d399', '#c084fc', '#fde68a'];

export function MagicOverlayCanvas({ fireworkTrigger, houseColor }: MagicOverlayCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sparksRef = useRef<Spark[]>([]);

  const launchFirework = (cx: number, cy: number, overrideColor?: string) => {
    const color = overrideColor || SPELL_PALETTE[Math.floor(Math.random() * SPELL_PALETTE.length)];
    const count = 48;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
      const speed = 2.2 + Math.random() * 5.2;
      sparksRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        size: 1.8 + Math.random() * 2.5,
        color,
        decay: 0.014 + Math.random() * 0.012,
      });
    }
    soundEngine.playFireworkBurst();
  };

  useEffect(() => {
    if (fireworkTrigger > 0) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      launchFirework(w * (0.25 + Math.random() * 0.5), h * (0.2 + Math.random() * 0.35), houseColor);
      setTimeout(() => {
        launchFirework(w * (0.2 + Math.random() * 0.6), h * (0.18 + Math.random() * 0.35), houseColor);
      }, 180);
    }
  }, [fireworkTrigger, houseColor]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const onMouseMove = (e: MouseEvent) => {
      for (let i = 0; i < 2; i++) {
        sparksRef.current.push({
          x: e.clientX + (Math.random() - 0.5) * 6,
          y: e.clientY + (Math.random() - 0.5) * 6,
          vx: (Math.random() - 0.5) * 1.1,
          vy: (Math.random() - 0.5) * 1.1 - 0.4,
          alpha: 0.9,
          size: 1.5 + Math.random() * 2.2,
          color: Math.random() > 0.35 ? '#f5c451' : '#7dd3fc',
          decay: 0.032,
        });
      }
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, input, textarea, select, a, label')) return;
      launchFirework(e.clientX, e.clientY);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('click', onClick);

    const autoTimer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        launchFirework(
          window.innerWidth * (0.15 + Math.random() * 0.7),
          window.innerHeight * (0.12 + Math.random() * 0.32)
        );
      }
    }, 4500);

    let rafId = 0;
    const loop = () => {
      rafId = requestAnimationFrame(loop);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const sparks = sparksRef.current;
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.045; // gravity
        s.vx *= 0.985;
        s.alpha -= s.decay;

        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };
    loop();

    return () => {
      cancelAnimationFrame(rafId);
      window.clearInterval(autoTimer);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('click', onClick);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 z-20 pointer-events-none" aria-hidden="true" />;
}
