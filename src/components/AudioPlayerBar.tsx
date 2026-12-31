import { useEffect, useState } from 'react';
import { Volume2, VolumeX, SkipForward, Music2 } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

export function AudioPlayerBar() {
  const [state, setState] = useState(() => soundEngine.getState());

  useEffect(() => {
    return soundEngine.subscribe(() => {
      setState(soundEngine.getState());
    });
  }, []);

  return (
    <div className="fixed top-4 right-4 z-40 flex items-center gap-2.5 rounded-full border border-amber-400/35 bg-[#0b0e1d]/85 px-3.5 py-2 text-xs text-amber-100 shadow-[0_0_25px_rgba(212,175,55,0.25)] backdrop-blur-md">
      <button
        type="button"
        onClick={() => soundEngine.toggleMusic()}
        aria-label={state.isPlaying ? 'Pause Music' : 'Play Music'}
        className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500/20 text-amber-300 transition hover:bg-amber-500/35 cursor-pointer"
      >
        {state.isPlaying ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
      </button>

      <div className="hidden sm:flex flex-col max-w-[190px]">
        <span className="flex items-center gap-1 font-medium text-amber-200 truncate">
          <Music2 className="h-3 w-3 shrink-0 text-amber-400" />
          <span className="truncate">{state.track.title}</span>
        </span>
        <span className="text-[10px] text-amber-100/60 truncate">
          {state.isPlaying ? 'Playing' : 'Paused'} • Track {state.trackIndex + 1}/{state.totalTracks}
        </span>
      </div>

      <button
        type="button"
        onClick={() => soundEngine.nextTrack()}
        title="Next Track"
        aria-label="Next Track"
        className="flex h-7 w-7 items-center justify-center rounded-full border border-amber-400/25 text-amber-200 transition hover:bg-amber-500/20 cursor-pointer"
      >
        <SkipForward className="h-3.5 w-3.5" />
      </button>

      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={state.volume}
        onChange={(e) => soundEngine.setVolume(parseFloat(e.target.value))}
        aria-label="Music Volume"
        className="hidden md:block w-16 accent-amber-400 cursor-pointer"
      />
    </div>
  );
}
