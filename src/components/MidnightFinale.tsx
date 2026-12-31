import { useEffect, useMemo, useRef, useState } from 'react';
import { Fireworks } from 'fireworks-js';
import confetti from 'canvas-confetti';
import { Sparkles, Flame, Clock } from 'lucide-react';

const BASE = import.meta.env.BASE_URL || '/';

interface MidnightFinaleProps {
  active: boolean;
  onClose: () => void;
}

export function MidnightFinale({ active, onClose }: MidnightFinaleProps) {
  const fwContainerRef = useRef<HTMLDivElement>(null);
  const fwInstanceRef = useRef<Fireworks | null>(null);
  const [liveClock, setLiveClock] = useState(() => new Date().toLocaleTimeString());

  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => {
      setLiveClock(new Date().toLocaleTimeString());
    }, 1000);
    return () => window.clearInterval(id);
  }, [active]);

  // Precompute 18 rising sky lanterns with varied horizontal positions, sizes & timings
  const lanterns = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        leftPct: 3 + ((i * 5.6 + (i % 3) * 2.1) % 92),
        size: 30 + (i % 5) * 14,
        duration: 11 + (i % 6) * 2.4,
        delay: -(i * 0.9),
      })),
    []
  );

  useEffect(() => {
    if (!active) return;

    // 1. Dense multi-shell fireworks-js rockets + real MIT explosion sounds!
    const container = fwContainerRef.current;
    if (container) {
      const fw = new Fireworks(container, {
        autoresize: true,
        opacity: 0.5,
        acceleration: 1.04,
        friction: 0.97,
        gravity: 1.45,
        particles: 110,
        traceLength: 3.5,
        traceSpeed: 10,
        explosion: 7,
        intensity: 48, // LOTS of fireworks!
        flickering: 65,
        lineStyle: 'round',
        hue: { min: 0, max: 360 },
        delay: { min: 14, max: 28 },
        rocketsPoint: { min: 10, max: 90 },
        lineWidth: {
          explosion: { min: 1.4, max: 3.6 },
          trace: { min: 0.8, max: 1.8 },
        },
        brightness: { min: 60, max: 95 },
        decay: { min: 0.012, max: 0.025 },
        mouse: { click: true, move: false, max: 3 },
        sound: {
          enabled: true,
          files: [
            `${BASE}assets/celebration/explosion0.mp3`,
            `${BASE}assets/celebration/explosion1.mp3`,
            `${BASE}assets/celebration/explosion2.mp3`,
          ],
          volume: { min: 12, max: 32 },
        },
      });
      fw.start();
      fwInstanceRef.current = fw;
    }

    // 2. Golden star & ribbon confetti side cannons!
    const fireCannon = (originX: number, angle: number) => {
      confetti({
        particleCount: 55,
        angle,
        spread: 68,
        origin: { x: originX, y: 0.85 },
        colors: ['#f6c453', '#fde68a', '#7dd3fc', '#fb7185', '#6ee7b7', '#ffffff'],
        shapes: ['star', 'circle'],
        scalar: 1.1,
        zIndex: 55,
      });
    };
    fireCannon(0.06, 58);
    fireCannon(0.94, 122);
    const cannonTimer = window.setInterval(() => {
      fireCannon(0.08, 60);
      fireCannon(0.92, 120);
    }, 3200);

    return () => {
      window.clearInterval(cannonTimer);
      fwInstanceRef.current?.stop();
      fwInstanceRef.current = null;
    };
  }, [active]);

  const handleExtraSalvo = () => {
    fwInstanceRef.current?.launch(6);
    confetti({
      particleCount: 90,
      spread: 110,
      origin: { y: 0.6 },
      colors: ['#f6c453', '#fff8dc', '#7dd3fc', '#f43f5e', '#34d399'],
      shapes: ['star', 'circle'],
      zIndex: 55,
    });
  };

  if (!active) return null;

  return (
    <div
      className="fixed inset-0 z-40 overflow-hidden"
      style={{
        backgroundImage: `linear-gradient(rgba(3,5,14,0.22), rgba(3,5,14,0.45)), url(${BASE}assets/images/castle-panorama-midnight.jpg)`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Compact corner clock badge after midnight strike */}
      <div className="fixed top-4 left-4 z-30 flex items-center gap-2 rounded-full border border-amber-300/50 bg-[#0b0d19]/75 px-3.5 py-1.5 text-xs text-amber-100 shadow-lg backdrop-blur-md">
        <Clock className="h-3.5 w-3.5 text-amber-300" />
        <span className="font-wizarding tracking-wide text-amber-200 tabular-nums">{liveClock}</span>
        <span className="text-[10px] text-amber-300/80">• 2027</span>
      </div>

      {/* Shooting stars */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <span
          className="animate-shooting-star absolute left-0 top-[14%] h-[2px] w-32 rounded-full bg-gradient-to-l from-white via-amber-200 to-transparent shadow-[0_0_10px_#fff]"
          style={{ animationDelay: '0s' }}
        />
        <span
          className="animate-shooting-star absolute left-0 top-[28%] h-[2px] w-24 rounded-full bg-gradient-to-l from-sky-100 via-sky-300 to-transparent shadow-[0_0_10px_#bae6fd]"
          style={{ animationDelay: '2.4s' }}
        />
      </div>

      {/* Rising Golden Sky Lanterns */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        {lanterns.map((l) => (
          <img
            key={l.id}
            src={`${BASE}assets/celebration/sky-lantern.png`}
            alt=""
            className="animate-lantern-rise absolute bottom-0 mix-blend-screen select-none"
            style={{
              left: `${l.leftPct}%`,
              width: `${l.size}px`,
              animationDuration: `${l.duration}s`,
              animationDelay: `${l.delay}s`,
            }}
          />
        ))}
      </div>

      {/* Soaring Golden Phoenix */}
      <img
        src={`${BASE}assets/celebration/phoenix-rise.png`}
        alt=""
        className="pointer-events-none animate-phoenix-soar fixed left-0 top-0 w-44 sm:w-64 mix-blend-screen select-none drop-shadow-[0_0_24px_rgba(255,190,60,0.65)]"
      />

      {/* Full-Screen fireworks-js Canvas */}
      <div ref={fwContainerRef} className="fixed inset-0 z-10 cursor-crosshair" />

      {/* Center Celebration Title + Rotating Arcane Magic Circle */}
      <div className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-between py-10 px-6 text-center">
        <div className="relative mt-6 flex flex-col items-center justify-center">
          <img
            src={`${BASE}assets/celebration/magic-circle.png`}
            alt=""
            className="animate-spin-slow pointer-events-none absolute h-64 w-64 sm:h-96 sm:w-96 rounded-full opacity-55 mix-blend-screen select-none"
          />
          <p className="relative font-letter text-3xl sm:text-4xl text-amber-200 drop-shadow-[0_2px_18px_rgba(0,0,0,0.95)]">
            Midnight Over the Castle
          </p>
          <h2 className="relative font-wizarding text-4xl sm:text-6xl md:text-7xl text-gold-shimmer drop-shadow-[0_6px_34px_rgba(0,0,0,0.95)]">
            Happy New Year 2027
          </h2>
          <p className="relative mt-2 font-parchment text-xl italic text-amber-50/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
            Tap anywhere in the sky for more fireworks!
          </p>
        </div>

        <div className="pointer-events-auto flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={handleExtraSalvo}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 px-6 py-2.5 text-xs sm:text-sm font-semibold text-slate-950 shadow-[0_0_25px_rgba(246,196,83,0.55)] transition hover:scale-105 cursor-pointer"
          >
            <Flame className="h-4 w-4" />
            <span>Launch More Fireworks</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/60 bg-black/55 px-6 py-2.5 text-xs sm:text-sm font-medium text-amber-100 backdrop-blur-md hover:bg-black/75 transition cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            <span>Return to Celebration</span>
          </button>
        </div>
      </div>
    </div>
  );
}
