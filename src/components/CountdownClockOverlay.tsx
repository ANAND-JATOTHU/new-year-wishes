import { useEffect, useRef, useState } from 'react';
import { Clock, Play, X } from 'lucide-react';

const BASE = import.meta.env.BASE_URL || '/';

interface CountdownClockOverlayProps {
  open: boolean;
  targetYear: number;
  realDiffMs: number;
  onClose: () => void;
  onMidnightHit: () => void;
}

export function CountdownClockOverlay({
  open,
  targetYear,
  realDiffMs,
  onClose,
  onMidnightHit,
}: CountdownClockOverlayProps) {
  const [previewEndTs, setPreviewEndTs] = useState<number | null>(null);
  const [previewSec, setPreviewSec] = useState<number>(10);
  const [nowStr, setNowStr] = useState(() => new Date().toLocaleTimeString());
  const firedRef = useRef(false);
  const lastTickSecRef = useRef<number>(-1);
  const onMidnightRef = useRef(onMidnightHit);
  onMidnightRef.current = onMidnightHit;

  const tickAudioRef = useRef<HTMLAudioElement | null>(null);
  const chimeAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    tickAudioRef.current = new Audio(`${BASE}assets/celebration/clock-tick.mp3`);
    tickAudioRef.current.volume = 0.45;
    chimeAudioRef.current = new Audio(`${BASE}assets/celebration/midnight-chime.mp3`);
    chimeAudioRef.current.volume = 0.65;
  }, []);

  useEffect(() => {
    if (!open) {
      setPreviewEndTs(null);
      setPreviewSec(10);
      firedRef.current = false;
      lastTickSecRef.current = -1;
      return;
    }
    const id = window.setInterval(() => {
      setNowStr(new Date().toLocaleTimeString());
    }, 500);
    return () => window.clearInterval(id);
  }, [open]);

  // Timestamp-driven 10-second preview countdown (immune to parent re-renders!)
  useEffect(() => {
    if (!open || previewEndTs === null) return;
    const step = () => {
      const remaining = Math.max(0, Math.ceil((previewEndTs - Date.now()) / 1000));
      setPreviewSec(remaining);
      if (remaining > 0 && remaining !== lastTickSecRef.current) {
        lastTickSecRef.current = remaining;
        if (tickAudioRef.current) {
          tickAudioRef.current.currentTime = 0;
          tickAudioRef.current.play().catch(() => {});
        }
      }
      if (remaining <= 0 && !firedRef.current) {
        firedRef.current = true;
        chimeAudioRef.current?.play().catch(() => {});
        onMidnightRef.current();
      }
    };
    step();
    const id = window.setInterval(step, 150);
    return () => window.clearInterval(id);
  }, [open, previewEndTs]);

  // Real midnight final-10s tick & trigger
  useEffect(() => {
    if (!open || previewEndTs !== null) return;
    const secsLeft = Math.ceil(realDiffMs / 1000);
    if (secsLeft > 0 && secsLeft <= 10 && secsLeft !== lastTickSecRef.current) {
      lastTickSecRef.current = secsLeft;
      if (tickAudioRef.current) {
        tickAudioRef.current.currentTime = 0;
        tickAudioRef.current.play().catch(() => {});
      }
    }
    if (realDiffMs <= 0 && !firedRef.current) {
      firedRef.current = true;
      chimeAudioRef.current?.play().catch(() => {});
      onMidnightRef.current();
    }
  }, [open, previewEndTs, realDiffMs]);

  if (!open) return null;

  const isPreview = previewEndTs !== null;
  const days = isPreview ? 0 : Math.floor(realDiffMs / (1000 * 60 * 60 * 24));
  const hours = isPreview ? 0 : Math.floor((realDiffMs / (1000 * 60 * 60)) % 24);
  const minutes = isPreview ? 0 : Math.floor((realDiffMs / (1000 * 60)) % 60);
  const seconds = isPreview ? previewSec : Math.floor((realDiffMs / 1000) % 60);
  const isFinalTen = isPreview || realDiffMs <= 10500;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center px-5 text-center transition-all duration-700"
      style={{
        backgroundImage: `linear-gradient(rgba(4,6,16,0.42), rgba(4,6,16,0.72)), url(${BASE}assets/images/castle-panorama-midnight.jpg)`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close countdown clock"
        className="fixed top-5 left-5 flex h-9 w-9 items-center justify-center rounded-full border border-amber-300/40 bg-black/50 text-amber-100 backdrop-blur-md hover:bg-black/75 transition cursor-pointer"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="relative flex flex-col items-center">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-300/35 bg-black/45 px-4 py-1.5 text-xs uppercase tracking-[0.22em] text-amber-200 backdrop-blur-md">
          <Clock className="h-3.5 w-3.5 text-amber-300" />
          <span>{isPreview ? 'Previewing Midnight Strike' : `Countdown to ${targetYear}`}</span>
        </div>

        {/* Large Ornate Clock Face */}
        <div
          className={`card-velvet rounded-3xl px-8 py-9 sm:px-14 sm:py-12 transition-transform duration-300 ${
            isFinalTen ? 'scale-105 border-amber-300 shadow-[0_0_65px_rgba(246,196,83,0.6)]' : ''
          }`}
        >
          {isFinalTen ? (
            <div className="font-wizarding text-8xl sm:text-9xl font-black text-gold-shimmer tabular-nums drop-shadow-[0_6px_30px_rgba(246,196,83,0.55)]">
              {seconds}
            </div>
          ) : (
            <div className="flex items-center justify-center gap-3 sm:gap-5 font-wizarding text-4xl sm:text-7xl text-gold-shimmer tabular-nums">
              {days > 0 && (
                <>
                  <div className="flex flex-col items-center">
                    <span>{String(days).padStart(2, '0')}</span>
                    <span className="mt-1 font-sans text-[10px] sm:text-xs uppercase tracking-widest text-amber-200/70">Days</span>
                  </div>
                  <span className="opacity-60 -mt-5">:</span>
                </>
              )}
              <div className="flex flex-col items-center">
                <span>{String(hours).padStart(2, '0')}</span>
                <span className="mt-1 font-sans text-[10px] sm:text-xs uppercase tracking-widest text-amber-200/70">Hrs</span>
              </div>
              <span className="opacity-60 -mt-5">:</span>
              <div className="flex flex-col items-center">
                <span>{String(minutes).padStart(2, '0')}</span>
                <span className="mt-1 font-sans text-[10px] sm:text-xs uppercase tracking-widest text-amber-200/70">Min</span>
              </div>
              <span className="opacity-60 -mt-5">:</span>
              <div className="flex flex-col items-center">
                <span>{String(seconds).padStart(2, '0')}</span>
                <span className="mt-1 font-sans text-[10px] sm:text-xs uppercase tracking-widest text-amber-200/70">Sec</span>
              </div>
            </div>
          )}

          <p className="mt-5 font-parchment text-lg italic text-amber-100/80">
            Local Time: {nowStr}
          </p>
        </div>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {!isPreview && (
            <button
              type="button"
              onClick={() => {
                firedRef.current = false;
                lastTickSecRef.current = -1;
                setPreviewSec(10);
                setPreviewEndTs(Date.now() + 10000);
              }}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 px-6 py-2.5 text-xs sm:text-sm font-semibold text-slate-950 shadow-lg transition hover:scale-105 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Preview 10s Countdown</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-amber-300/45 bg-black/50 px-6 py-2.5 text-xs sm:text-sm font-medium text-amber-100 backdrop-blur-md hover:bg-black/75 transition cursor-pointer"
          >
            Back to Page
          </button>
        </div>
      </div>
    </div>
  );
}
