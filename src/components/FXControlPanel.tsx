import { useState } from 'react';
import { Sparkles, SlidersHorizontal, Wand2, Flame } from 'lucide-react';
import type { SceneFXSettings } from '../three/GreatHallScene';

interface FXControlPanelProps {
  fx: SceneFXSettings;
  onChange: (next: SceneFXSettings) => void;
  onSummonWizard: () => void;
  onCastFireworks: () => void;
  onPlayFinale: () => void;
}

export function FXControlPanel({ fx, onChange, onSummonWizard, onCastFireworks, onPlayFinale }: FXControlPanelProps) {
  const [open, setOpen] = useState(false);

  const toggle = (key: keyof Omit<SceneFXSettings, 'houseGlowHex'>) => {
    onChange({ ...fx, [key]: !fx[key] });
  };

  return (
    <div className="fixed bottom-4 left-4 z-40 flex flex-col items-start gap-2">
      {open && (
        <div className="w-64 rounded-2xl border border-amber-400/30 bg-[#0b0e1d]/92 p-4 text-xs text-amber-100 shadow-2xl backdrop-blur-xl">
          <div className="mb-3 flex items-center justify-between border-b border-amber-400/20 pb-2">
            <span className="font-semibold tracking-wider uppercase text-amber-300 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> 3D Engine & FX
            </span>
            <span className="text-[10px] text-amber-200/60">Three.js WebGL</span>
          </div>

          <div className="space-y-2">
            {(
              [
                ['bloom', 'HDR Unreal Bloom'],
                ['reflections', 'Great Hall Reflections'],
                ['motionBlur', 'Temporal Motion Blur'],
                ['colorGrading', 'Cinematic Color Grading'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex items-center justify-between cursor-pointer select-none">
                <span className="text-amber-100/85">{label}</span>
                <input
                  type="checkbox"
                  checked={fx[key]}
                  onChange={() => toggle(key)}
                  className="h-4 w-4 accent-amber-400 rounded cursor-pointer"
                />
              </label>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 pt-2 border-t border-amber-400/20">
            <button
              type="button"
              onClick={onSummonWizard}
              className="flex items-center justify-center gap-1 rounded-lg bg-amber-500/20 px-2.5 py-1.5 text-[11px] font-medium text-amber-200 hover:bg-amber-500/35 transition cursor-pointer"
            >
              <Wand2 className="h-3 w-3" /> Fly Wizard
            </button>
            <button
              type="button"
              onClick={onCastFireworks}
              className="flex items-center justify-center gap-1 rounded-lg bg-sky-500/20 px-2.5 py-1.5 text-[11px] font-medium text-sky-200 hover:bg-sky-500/35 transition cursor-pointer"
            >
              <Flame className="h-3 w-3" /> Fireworks
            </button>
            <button
              type="button"
              onClick={onPlayFinale}
              className="col-span-2 flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-500/35 to-yellow-500/25 px-2.5 py-1.5 text-[11px] font-semibold text-amber-100 hover:from-amber-500/50 transition cursor-pointer"
            >
              <Sparkles className="h-3 w-3" /> Play Castle Midnight Finale
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full border border-amber-400/35 bg-[#0b0e1d]/85 px-3.5 py-2 text-xs font-medium text-amber-200 shadow-lg backdrop-blur-md hover:bg-amber-500/20 transition cursor-pointer"
      >
        <SlidersHorizontal className="h-3.5 w-3.5 text-amber-400" />
        <span>Spell FX</span>
      </button>
    </div>
  );
}
