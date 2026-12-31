import { useEffect, useState } from 'react';
import { Copy, Check, Mail } from 'lucide-react';
import { QUICK_WISH_HEADLINE, WISH_LIBRARY, generatePersonalWish } from '../data/wishes';
import { soundEngine } from '../audio/soundEngine';

const BASE = import.meta.env.BASE_URL || '/';

interface MakeYourWishSectionProps {
  onSpark?: () => void;
  onSealInLetter?: (name: string, wish: string) => void;
}

export function MakeYourWishSection({ onSpark, onSealInLetter }: MakeYourWishSectionProps) {
  const [currentWish, setCurrentWish] = useState(QUICK_WISH_HEADLINE);
  const [name, setName] = useState('');
  const [personalWish, setPersonalWish] = useState<{ name: string; text: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const pickNewWish = () => {
    const next = WISH_LIBRARY[Math.floor(Math.random() * WISH_LIBRARY.length)];
    setCurrentWish(next.text);
  };

  useEffect(() => {
    const id = window.setInterval(pickNewWish, 15000);
    return () => window.clearInterval(id);
  }, []);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) return;
    setPersonalWish({ name: clean, text: generatePersonalWish(clean) });
    soundEngine.playSortingChime();
    onSpark?.();
  };

  const handleCopy = () => {
    if (!personalWish) return;
    navigator.clipboard?.writeText(personalWish.text).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section
      id="make-your-wish"
      className="relative px-5 py-24"
      style={{
        backgroundImage: `linear-gradient(rgba(8,10,20,0.58), rgba(8,10,20,0.74)), url(${BASE}assets/images/fawkes.jpg)`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="relative z-20 card-velvet mx-auto max-w-3xl rounded-3xl p-7 sm:p-11 text-center">
        <h2 className="font-wizarding text-3xl sm:text-5xl text-gold-shimmer">
          Make Your Wish
        </h2>

        {/* Random Wishes Highlight */}
        <div className="mt-7 rounded-2xl border border-amber-300/30 bg-black/45 p-6">
          <h3 className="font-wizarding text-lg sm:text-xl text-amber-300">
            ✨ Wishes for 2027
          </h3>
          <p className="mt-3 font-parchment text-2xl italic leading-relaxed text-amber-50">
            {currentWish}
          </p>
          <button
            type="button"
            onClick={pickNewWish}
            className="mt-5 inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-amber-500/15 px-5 py-2 text-xs font-medium text-amber-100 hover:bg-amber-500/30 transition cursor-pointer"
          >
            <span>🔄 New Wish</span>
          </button>
        </div>

        <div className="my-8 h-px bg-gradient-to-r from-transparent via-amber-300/40 to-transparent" />

        {/* Personal Wish Generator */}
        <form onSubmit={handleGenerate} className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={32}
            required
            placeholder="Enter your name..."
            className="w-full sm:max-w-xs rounded-full border border-amber-300/35 bg-black/50 px-5 py-3 text-sm text-amber-50 placeholder:text-amber-200/45 focus:border-amber-300 focus:outline-none"
          />
          <button
            type="submit"
            className="w-full sm:w-auto rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 px-7 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(246,196,83,0.4)] transition hover:scale-105 cursor-pointer"
          >
            Generate Personal Wish
          </button>
        </form>

        {personalWish && (
          <div className="mt-7 rounded-2xl border border-amber-300/45 bg-gradient-to-br from-amber-950/55 via-black/50 to-slate-950/70 p-6">
            <p className="font-parchment text-2xl italic leading-relaxed text-amber-50">
              “{personalWish.text}”
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/35 px-4 py-1.5 text-xs text-amber-100 hover:bg-amber-400/20 transition cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Wish'}</span>
              </button>
              {onSealInLetter && (
                <button
                  type="button"
                  onClick={() => onSealInLetter(personalWish.name, personalWish.text)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 border border-amber-300/45 px-4 py-1.5 text-xs text-amber-100 hover:bg-amber-400/35 transition cursor-pointer"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Seal in Owl Post Letter</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
