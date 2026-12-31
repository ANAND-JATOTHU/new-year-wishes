import { useEffect, useState, useCallback, useRef } from 'react';

const BASE = import.meta.env.BASE_URL || '/';

type FlightPath = 'diag-up-ltr' | 'diag-down-rtl' | 'arc-high-ltr' | 'arc-high-rtl' | 'swoop-up-rtl' | 'wave-mid-ltr';

const FLIGHT_PATHS: { name: FlightPath; flipX: boolean }[] = [
  { name: 'diag-up-ltr', flipX: false },
  { name: 'diag-down-rtl', flipX: true },
  { name: 'arc-high-ltr', flipX: false },
  { name: 'arc-high-rtl', flipX: true },
  { name: 'swoop-up-rtl', flipX: true },
  { name: 'wave-mid-ltr', flipX: false },
];

interface FlightConfig {
  id: number;
  path: FlightPath;
  flipX: boolean;
  durationSec: number;
  scale: number;
  opacity: number;
  offsetTop: number;
}

interface FlyingWizardProps {
  summonTrigger: number;
}

export function FlyingWizard({ summonTrigger }: FlyingWizardProps) {
  const [flight, setFlight] = useState<FlightConfig | null>(null);
  const timerRef = useRef<number | null>(null);

  const launch = useCallback(() => {
    const pick = FLIGHT_PATHS[Math.floor(Math.random() * FLIGHT_PATHS.length)];
    setFlight({
      id: Date.now() + Math.random(),
      path: pick.name,
      flipX: pick.flipX,
      durationSec: 7.5 + Math.random() * 5.0,
      scale: 0.58 + Math.random() * 0.42, // small & varied distances
      opacity: 0.68 + Math.random() * 0.25,
      offsetTop: Math.random() * 20, // vertical shift %
    });
  }, []);

  useEffect(() => {
    if (summonTrigger > 0) launch();
  }, [summonTrigger, launch]);

  useEffect(() => {
    const schedule = (delayMs: number) => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        if (document.visibilityState === 'visible') launch();
        schedule(4000 + Math.random() * 5500); // natural background roaming
      }, delayMs);
    };
    schedule(1200);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [launch]);

  if (!flight) return null;

  return (
    // Low z-index (z-[5]) so wizard roams subtly in the background behind foreground text/cards!
    <div
      key={flight.id}
      className="fixed inset-0 z-[5] pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      <div
        className={`absolute left-0 top-0 will-change-transform wizard-path-${flight.path}`}
        style={{
          animationDuration: `${flight.durationSec}s`,
          marginTop: `${flight.offsetTop}vh`,
          opacity: flight.opacity,
        }}
        onAnimationEnd={() => setFlight(null)}
      >
        <div
          className="relative flex items-center"
          style={{
            transform: `scale(${flight.scale}) scaleX(${flight.flipX ? -1 : 1})`,
          }}
        >
          {/* Delicate stardust tail */}
          <div className="absolute -left-14 top-1/2 flex -translate-y-1/2 items-center gap-1 opacity-85">
            <span className="h-1 w-10 rounded-full bg-gradient-to-l from-amber-300/80 via-yellow-200/35 to-transparent blur-[1px]" />
            <span className="h-1.5 w-1.5 -ml-8 rounded-full bg-amber-200 shadow-[0_0_8px_#fde68a]" />
            <span className="h-1 w-1 ml-1 -mt-4 rounded-full bg-yellow-100/90" />
          </div>

          <img
            src={`${BASE}assets/images/flying-wizard.png`}
            alt=""
            className="w-16 sm:w-20 md:w-24 select-none drop-shadow-[0_0_10px_rgba(255,209,102,0.5)]"
            draggable={false}
          />
        </div>
      </div>
    </div>
  );
}
