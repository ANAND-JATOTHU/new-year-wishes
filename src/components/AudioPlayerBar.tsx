import { useEffect, useRef, useState } from 'react';
import { Music2, Pause, Play, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

export function AudioPlayerBar() {
  const [state, setState] = useState(() => soundEngine.getState());
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => soundEngine.subscribe(() => setState(soundEngine.getState())), []);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, [open]);

  return (
    <div ref={wrapRef} className="fixed top-4 right-4 z-50 flex flex-col items-end gap-2">
      {/* Tiny compact circular music button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={state.isPlaying ? 'Music controls (playing)' : 'Music controls (paused)'}
        title="Music"
        className={`flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition hover:scale-105 cursor-pointer ${
          state.isPlaying
            ? 'border-amber-300/70 bg-amber-500/25 text-amber-200 shadow-[0_0_16px_rgba(246,196,83,0.45)]'
            : 'border-amber-300/35 bg-[#0b0d19]/75 text-amber-100/70 shadow-lg'
        }`}
      >
        {state.isPlaying ? <Music2 className="h-4 w-4 animate-pulse" /> : <VolumeX className="h-4 w-4" />}
      </button>

      {/* Compact popover when clicked */}
      {open && (
        <div className="w-56 rounded-2xl border border-amber-300/35 bg-[#0b0d19]/92 p-3 text-xs text-amber-100 shadow-2xl backdrop-blur-xl">
          <p className="truncate font-parchment text-base text-amber-100 mb-2">
            {state.track.title}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => soundEngine.toggleMusic()}
              aria-label={state.isPlaying ? 'Pause' : 'Play'}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-400/25 text-amber-200 hover:bg-amber-400/40 cursor-pointer"
            >
              {state.isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => soundEngine.nextTrack()}
              aria-label="Next melody"
              title="Next melody"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-amber-300/25 text-amber-200 hover:bg-amber-400/20 cursor-pointer"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>
            <Volume2 className="h-3.5 w-3.5 shrink-0 text-amber-300/75" />
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={state.volume}
              onChange={(e) => soundEngine.setVolume(parseFloat(e.target.value))}
              aria-label="Volume"
              className="w-full accent-amber-400 cursor-pointer"
            />
          </div>
        </div>
      )}
    </div>
  );
}
