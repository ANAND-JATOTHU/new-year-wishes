import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { generateMotivation } from '../data/wishes';
import { soundEngine } from '../audio/soundEngine';

const BASE = import.meta.env.BASE_URL || '/';

interface ResolutionSectionProps {
  onSpark?: () => void;
  onSendToSorting?: (goal: string) => void;
}

export function ResolutionSection({ onSpark, onSendToSorting }: ResolutionSectionProps) {
  const [input, setInput] = useState('');
  const [lastGoal, setLastGoal] = useState('');
  const [motivation, setMotivation] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const goal = input.trim();
    if (!goal) return;
    setLastGoal(goal);
    setMotivation(generateMotivation(goal));
    soundEngine.playLumosSpell();
    onSpark?.();
    setInput('');
  };

  return (
    <section
      id="resolution"
      className="relative px-5 py-24"
      style={{
        backgroundImage: `linear-gradient(rgba(8,10,20,0.58), rgba(8,10,20,0.72)), url(${BASE}assets/images/ravenclaw.jpg)`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="relative z-20 card-velvet mx-auto max-w-3xl rounded-3xl p-7 sm:p-11 text-center">
        <h2 className="font-wizarding text-2xl sm:text-4xl text-gold-shimmer">
          🎯 What&apos;s Your 2027 Resolution?
        </h2>
        <p className="mt-2 font-parchment text-xl text-amber-100/85">
          Share your goals and get personalized motivation!
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={3}
            maxLength={220}
            required
            placeholder="I want to..."
            className="w-full rounded-2xl border border-amber-300/35 bg-black/50 p-4 text-sm sm:text-base text-amber-50 placeholder:text-amber-200/45 focus:border-amber-300 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 px-8 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(246,196,83,0.4)] transition hover:scale-105 cursor-pointer"
          >
            <span>Get Motivation ⚡</span>
          </button>
        </form>

        {motivation && (
          <div className="mt-7 rounded-2xl border border-amber-300/40 bg-black/45 p-6 text-center">
            <p className="text-xs uppercase tracking-widest text-amber-300/80 mb-2">
              Your Goal: “{lastGoal}”
            </p>
            <p className="font-parchment text-xl sm:text-2xl italic leading-relaxed text-amber-50">
              {motivation}
            </p>
            {onSendToSorting && (
              <button
                type="button"
                onClick={() => onSendToSorting(lastGoal)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-amber-300/35 px-4 py-1.5 text-xs text-amber-200 hover:bg-amber-400/20 transition cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Ask the Sorting Hat Too</span>
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
