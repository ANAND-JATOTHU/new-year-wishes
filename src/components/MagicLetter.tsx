import { useEffect, useRef, useState } from 'react';
import lottie from 'lottie-web';
import { toPng } from 'html-to-image';
import { Download, RotateCcw, Share2, Sparkles, Check, Copy } from 'lucide-react';
import type { HogwartsHouse } from '../data/wishes';
import { soundEngine } from '../audio/soundEngine';

const BASE = import.meta.env.BASE_URL || '/';

interface MagicLetterProps {
  recipientName: string;
  house: HogwartsHouse;
  wishText: string;
  onOpen?: () => void;
}

export function MagicLetter({ recipientName, house, wishText, onOpen }: MagicLetterProps) {
  const [phase, setPhase] = useState<'sealed' | 'opening' | 'opened'>('sealed');
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const owlRef = useRef<HTMLDivElement>(null);
  const letterRef = useRef<HTMLDivElement>(null);

  // Load real Lottie owl delivery animation downloaded from ElvisChenML/hogwarts-letter (MIT)
  useEffect(() => {
    if (!owlRef.current) return;
    const anim = lottie.loadAnimation({
      container: owlRef.current,
      renderer: 'svg',
      loop: true,
      autoplay: true,
      path: `${BASE}assets/letter/owl-animation.json`,
    });
    return () => anim.destroy();
  }, []);

  // Reset to sealed when recipient or house changes so user gets to break the seal again!
  useEffect(() => {
    setPhase('sealed');
  }, [recipientName, house.id, wishText]);

  const handleBreakSeal = () => {
    if (phase !== 'sealed') return;
    soundEngine.playSortingChime();
    setPhase('opening');
    onOpen?.();
    window.setTimeout(() => {
      setPhase('opened');
    }, 950);
  };

  const handleDownload = async () => {
    if (!letterRef.current) return;
    try {
      const dataUrl = await toPng(letterRef.current, { pixelRatio: 2 });
      const a = document.createElement('a');
      a.download = `new-year-2027-letter-${recipientName.toLowerCase().replace(/\s+/g, '-') || 'wizard'}.png`;
      a.href = dataUrl;
      a.click();
    } catch (e) {
      console.error('Letter export failed:', e);
    }
  };

  const siteUrl = typeof window !== 'undefined' ? window.location.href.split('#')[0] : '';
  const shareText = `✨ Dearest ${recipientName || 'Friend'},\n\n“${wishText}”\n\n— House of ${house.name} · Happy New Year 2027!\n${siteUrl}`;

  const handleShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        if (letterRef.current) {
          const dataUrl = await toPng(letterRef.current, { pixelRatio: 2 });
          const blob = await (await fetch(dataUrl)).blob();
          const file = new File([blob], 'new-year-2027-letter.png', { type: 'image/png' });
          if (navigator.canShare?.({ files: [file] })) {
            await navigator.share({
              title: 'New Year 2027 Letter',
              text: shareText,
              files: [file],
            });
            return;
          }
        }
        await navigator.share({
          title: 'New Year 2027 Letter',
          text: shareText,
          url: siteUrl,
        });
        return;
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
      }
    }
    setShareOpen((v) => !v);
  };

  const handleCopyShare = () => {
    navigator.clipboard?.writeText(shareText).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="relative flex flex-col items-center py-6">
      {/* Subtle Lottie Owl flying above the letter */}
      <div className="pointer-events-none mb-2 flex items-center justify-center gap-3">
        <div ref={owlRef} className="h-16 w-20 opacity-95 mix-blend-screen drop-shadow-[0_0_12px_rgba(246,196,83,0.45)]" />
        <span className="font-letter italic text-lg text-amber-200/85">
          {phase === 'sealed' ? 'Tap the crimson wax seal to open your letter' : 'Delivered by Midnight Owl Post'}
        </span>
      </div>

      {/* ENVELOPE STAGE */}
      {phase !== 'opened' && (
        <div className="relative mx-auto mt-2 w-full max-w-md [perspective:1200px]">
          {/* Floating Feather Accent */}
          <img
            src={`${BASE}assets/letter/feather.png`}
            alt=""
            className="pointer-events-none absolute -right-6 -top-8 z-20 w-16 rotate-12 opacity-90 animate-float-slow"
          />

          <button
            type="button"
            onClick={handleBreakSeal}
            aria-label="Break wax seal and open letter"
            className="group relative block w-full cursor-pointer text-left transition-transform duration-500 hover:scale-[1.02]"
          >
            {/* Envelope Body */}
            <div
              className="relative h-64 w-full overflow-hidden rounded-lg border border-amber-700/40 shadow-[0_25px_65px_rgba(0,0,0,0.65)]"
              style={{
                backgroundImage: `url(${BASE}assets/letter/envelope.jpg)`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-b from-amber-100/20 to-amber-900/25" />

              {/* Rising Inner Parchment Preview during opening */}
              <div
                className={`absolute inset-x-5 bottom-3 h-48 rounded border border-amber-800/30 shadow-inner transition-transform duration-700 ${
                  phase === 'opening' ? '-translate-y-24 opacity-100' : 'translate-y-6 opacity-0'
                }`}
                style={{
                  backgroundImage: `url(${BASE}assets/letter/parchment.jpg)`,
                  backgroundSize: 'cover',
                }}
              />

              {/* Top Triangular Envelope Flap */}
              <div
                className={`absolute inset-x-0 top-0 z-10 h-36 origin-top transition-transform duration-700 [transform-style:preserve-3d] ${
                  phase === 'opening' ? '[transform:rotateX(170deg)]' : ''
                }`}
                style={{
                  clipPath: 'polygon(0 0, 100% 0, 50% 95%)',
                  backgroundImage: `linear-gradient(rgba(92,58,28,0.22), rgba(40,22,10,0.38)), url(${BASE}assets/letter/envelope.jpg)`,
                  backgroundSize: 'cover',
                }}
              />

              {/* Recipient Address Calligraphy */}
              <div className="absolute bottom-6 left-7 z-10 max-w-[75%] text-amber-950">
                <p className="font-address text-xl sm:text-2xl leading-tight drop-shadow-[0_1px_0_rgba(255,255,255,0.45)]">
                  To: {recipientName || 'Dear Friend'}
                </p>
                <p className="font-parchment text-sm font-semibold text-amber-900/90">
                  House of {house.name} · New Year 2027
                </p>
              </div>

              {/* Crimson Wax Seal */}
              <div
                className={`absolute left-1/2 top-[52%] z-20 -translate-x-1/2 -translate-y-1/2 transition-all duration-500 ${
                  phase === 'opening'
                    ? 'scale-150 opacity-0 rotate-12'
                    : 'group-hover:scale-110 group-hover:drop-shadow-[0_0_24px_rgba(220,38,38,0.85)]'
                }`}
              >
                <img
                  src={`${BASE}assets/letter/wax-seal.png`}
                  alt="Break Wax Seal"
                  className="h-20 w-20 object-contain drop-shadow-[0_6px_16px_rgba(0,0,0,0.6)]"
                />
              </div>
            </div>
          </button>
        </div>
      )}

      {/* UNFOLDED PARCHMENT LETTER */}
      {phase === 'opened' && (
        <div className="w-full max-w-xl animate-letter-unfold">
          <div
            ref={letterRef}
            className="relative overflow-hidden rounded-xl border-2 border-amber-700/50 p-7 sm:p-10 text-amber-950 shadow-[0_30px_80px_rgba(0,0,0,0.75)]"
            style={{
              backgroundImage: `linear-gradient(rgba(246,232,200,0.82), rgba(235,212,166,0.88)), url(${BASE}assets/letter/parchment.jpg)`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <img
              src={`${BASE}assets/letter/hogwarts-crest.png`}
              alt="Hogwarts Crest"
              className="mx-auto mb-3 h-20 w-20 object-contain drop-shadow-md ink-reveal"
              style={{ animationDelay: '0.1s' }}
            />

            <p
              className="text-center font-wizarding text-[11px] uppercase tracking-[0.26em] text-amber-900/80 ink-reveal"
              style={{ animationDelay: '0.25s' }}
            >
              Midnight Decree · Year 2027
            </p>

            <h3
              className="mt-2 text-center font-letter text-3xl sm:text-4xl text-amber-950 ink-reveal"
              style={{ animationDelay: '0.45s' }}
            >
              Dearest {recipientName || 'Friend'},
            </h3>

            <p
              className="mt-1 text-center text-xs font-bold uppercase tracking-widest ink-reveal"
              style={{ color: house.primaryColor, animationDelay: '0.6s' }}
            >
              House of {house.name} — {house.motto}
            </p>

            <p
              className="mt-5 text-center font-parchment text-xl sm:text-2xl italic leading-relaxed text-amber-950 ink-reveal"
              style={{ animationDelay: '0.8s' }}
            >
              “{wishText}”
            </p>

            <div
              className="mt-6 flex items-center justify-between gap-2 border-t border-amber-900/25 pt-4 pr-14 sm:pr-16 font-letter text-base sm:text-lg text-amber-900 ink-reveal"
              style={{ animationDelay: '1.05s' }}
            >
              <span>With brightest magic,</span>
              <span className="flex items-center gap-1 font-semibold shrink-0">
                <Sparkles className="h-4 w-4 text-amber-700" /> Happy 2027
              </span>
            </div>

            <img
              src={`${BASE}assets/letter/wax-seal.png`}
              alt=""
              className="pointer-events-none absolute bottom-2 right-3 h-12 w-12 sm:h-14 sm:w-14 opacity-85 drop-shadow-md"
            />
          </div>

          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 px-5 py-2.5 text-xs font-semibold text-slate-950 shadow-lg transition hover:scale-105 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Save Letter</span>
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 rounded-full border border-emerald-400/50 bg-emerald-500/20 px-5 py-2.5 text-xs font-semibold text-emerald-100 shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-emerald-500/35 cursor-pointer"
            >
              <Share2 className="h-4 w-4 text-emerald-300" />
              <span>Share Letter</span>
            </button>
            <button
              type="button"
              onClick={() => setPhase('sealed')}
              className="inline-flex items-center gap-2 rounded-full border border-amber-300/45 bg-black/45 px-5 py-2.5 text-xs font-medium text-amber-100 backdrop-blur-md transition hover:bg-amber-500/25 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Close &amp; Reseal</span>
            </button>
          </div>

          {shareOpen && (
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-amber-300/30 bg-black/60 px-4 py-3 backdrop-blur-md">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-emerald-600/80 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-500 transition"
              >
                WhatsApp
              </a>
              <a
                href={`https://t.me/share/url?url=${encodeURIComponent(siteUrl)}&text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-sky-600/80 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-sky-500 transition"
              >
                Telegram
              </a>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-slate-700 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-slate-600 transition"
              >
                X / Twitter
              </a>
              <button
                type="button"
                onClick={handleCopyShare}
                className="inline-flex items-center gap-1 rounded-full border border-amber-300/35 px-3.5 py-1.5 text-xs text-amber-100 hover:bg-amber-400/20 transition cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Text'}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
