import { useEffect, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import {
  Sparkles,
  Wand2,
  Download,
  RefreshCw,
  Flame,
  ScrollText,
  Clock,
  Crown,
  ExternalLink,
} from 'lucide-react';
import { GreatHallScene, type SceneFXSettings } from './three/GreatHallScene';
import { MagicOverlayCanvas } from './components/MagicOverlayCanvas';
import { AudioPlayerBar } from './components/AudioPlayerBar';
import { FXControlPanel } from './components/FXControlPanel';
import { soundEngine } from './audio/soundEngine';
import {
  HOGWARTS_HOUSES,
  OWL_POST_WISHES,
  WISH_CARD_PILLARS,
  sortResolution,
  type HogwartsHouse,
  type HouseId,
  type WishCategory,
} from './data/wishes';

const BASE = import.meta.env.BASE_URL || '/';

function useCountdown() {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0, targetYear: 2027, isEve: false });

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const targetYear = now.getFullYear() + 1;
      const target = new Date(targetYear, 0, 1, 0, 0, 0);
      const diff = Math.max(0, target.getTime() - now.getTime());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setTimeLeft({ days, hours, minutes, seconds, targetYear, isEve: diff < 24 * 60 * 60 * 1000 });
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  return timeLeft;
}

export default function App() {
  const [entered, setEntered] = useState(false);
  const [loadPct, setLoadPct] = useState(0);

  const [fx, setFx] = useState<SceneFXSettings>({
    bloom: true,
    motionBlur: true,
    reflections: true,
    colorGrading: true,
    houseGlowHex: 0xf5c451,
  });

  const [burstTrigger, setBurstTrigger] = useState(0);
  const [wizardTrigger, setWizardTrigger] = useState(0);
  const [fireworkTrigger, setFireworkTrigger] = useState(0);
  const [finaleTrigger, setFinaleTrigger] = useState(0);
  const [finaleActive, setFinaleActive] = useState(false);
  const midnightTriggeredRef = useRef(false);

  // Rotating 3-pillar cards
  const [pillarIdx, setPillarIdx] = useState({ beginnings: 0, adventures: 0, dreams: 0 });
  useEffect(() => {
    const id = window.setInterval(() => {
      setPillarIdx({
        beginnings: Math.floor(Math.random() * WISH_CARD_PILLARS.beginnings.length),
        adventures: Math.floor(Math.random() * WISH_CARD_PILLARS.adventures.length),
        dreams: Math.floor(Math.random() * WISH_CARD_PILLARS.dreams.length),
      });
    }, 8000);
    return () => window.clearInterval(id);
  }, []);

  // Sorting Ceremony state
  const [resolutionText, setResolutionText] = useState('');
  const [isSorting, setIsSorting] = useState(false);
  const [sortingResult, setSortingResult] = useState<{
    house: HogwartsHouse;
    prophecy: string;
    actionStep: string;
    goal: string;
  } | null>(null);

  // Owl Post Wishes state
  const [wishCategory, setWishCategory] = useState<WishCategory>('all');
  const [owlWish, setOwlWish] = useState(OWL_POST_WISHES[0]);

  // Personal Scroll Generator
  const [guestName, setGuestName] = useState('');
  const [selectedHouse, setSelectedHouse] = useState<HouseId>('gryffindor');
  const [personalScroll, setPersonalScroll] = useState<{ name: string; house: HogwartsHouse; wish: string } | null>(null);
  const scrollCardRef = useRef<HTMLDivElement>(null);

  const countdown = useCountdown();

  const playMidnightFinale = () => {
    soundEngine.playLumosSpell();
    setTimeout(() => soundEngine.playSortingChime(), 500);
    setFinaleTrigger((n) => n + 1);
    setFireworkTrigger((n) => n + 1);
    setTimeout(() => setFireworkTrigger((n) => n + 1), 2200);
    setTimeout(() => setFireworkTrigger((n) => n + 1), 4500);
  };

  // Auto-trigger Hogwarts Midnight Finale at 12:00 AM
  useEffect(() => {
    if (
      entered &&
      !midnightTriggeredRef.current &&
      countdown.days === 0 &&
      countdown.hours === 0 &&
      countdown.minutes === 0 &&
      countdown.seconds <= 1
    ) {
      midnightTriggeredRef.current = true;
      playMidnightFinale();
    }
  }, [entered, countdown]);

  // Preloader progress
  useEffect(() => {
    const id = window.setInterval(() => {
      setLoadPct((prev) => {
        if (prev >= 100) {
          window.clearInterval(id);
          return 100;
        }
        return Math.min(100, prev + 8);
      });
    }, 55);
    return () => window.clearInterval(id);
  }, []);

  const handleEnterHall = () => {
    setEntered(true);
    soundEngine.playLumosSpell();
    soundEngine.startMusic();
    setBurstTrigger((n) => n + 1);
    setFireworkTrigger((n) => n + 1);
  };

  const triggerFullCelebration = (hex?: number, colorCss?: string) => {
    if (hex) setFx((prev) => ({ ...prev, houseGlowHex: hex }));
    setBurstTrigger((n) => n + 1);
    setFireworkTrigger((n) => n + 1);
    if (colorCss) {
      // triggers colored fireworks
    }
  };

  const handleSortSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const goal = resolutionText.trim() || 'Embrace courage, wisdom, and magic in 2027';
    setIsSorting(true);
    soundEngine.playLumosSpell();
    window.setTimeout(() => {
      const res = sortResolution(goal);
      setSortingResult({ ...res, goal });
      setSelectedHouse(res.house.id);
      setIsSorting(false);
      soundEngine.playSortingChime();
      triggerFullCelebration(res.house.glowHex);
      setResolutionText('');
    }, 1100);
  };

  const shuffleOwlWish = (cat: WishCategory = wishCategory) => {
    const pool = cat === 'all' ? OWL_POST_WISHES : OWL_POST_WISHES.filter((w) => w.category === cat);
    const next = pool[Math.floor(Math.random() * pool.length)] || OWL_POST_WISHES[0];
    setOwlWish(next);
  };

  const handleGenerateScroll = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = guestName.trim();
    if (!cleanName) return;
    const house = HOGWARTS_HOUSES[selectedHouse];
    setPersonalScroll({
      name: cleanName,
      house,
      wish: house.newYearBlessing,
    });
    soundEngine.playSortingChime();
    triggerFullCelebration(house.glowHex);
  };

  const handleDownloadScroll = async () => {
    if (!scrollCardRef.current) return;
    try {
      const dataUrl = await toPng(scrollCardRef.current, { pixelRatio: 2 });
      const link = document.createElement('a');
      link.download = `hogwarts-2027-wish-${personalScroll?.name.toLowerCase().replace(/\s+/g, '-') || 'scroll'}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Could not export scroll PNG:', err);
    }
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden text-amber-50">
      {/* 3D Great Hall WebGL Scene */}
      <GreatHallScene
        fx={fx}
        burstTrigger={burstTrigger}
        wizardTrigger={wizardTrigger}
        finaleTrigger={finaleTrigger}
        onFinaleStateChange={setFinaleActive}
      />

      {/* Cinematic Finale Overlay Banner */}
      {finaleActive && (
        <div className="fixed inset-x-0 top-20 z-30 flex justify-center pointer-events-none px-4">
          <div className="rounded-full border border-amber-300/50 bg-[#040611]/70 px-6 py-2.5 text-center backdrop-blur-md shadow-[0_0_35px_rgba(212,175,55,0.4)]">
            <p className="font-wizarding text-sm sm:text-lg text-gold-shimmer">
              ✨ Happy New Year 2027 — Hogwarts Midnight Finale ✨
            </p>
          </div>
        </div>
      )}

      {/* 2D Wand Sparkle Trail + Interactive Fireworks */}
      <MagicOverlayCanvas
        fireworkTrigger={fireworkTrigger}
        houseColor={sortingResult?.house.accentColor}
      />

      {/* Preloader: Marauder's Entrance */}
      {!entered && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#040611]/95 px-6 text-center backdrop-blur-xl">
          <img
            src={`${BASE}images/wizarding-crest.jpg`}
            alt="2027 Wizarding Crest"
            className="mb-6 h-32 w-32 rounded-full border-2 border-amber-400/50 object-cover shadow-[0_0_45px_rgba(212,175,55,0.4)] animate-float-slow"
          />
          <p className="font-parchment italic text-lg text-amber-200/80 mb-2">
            “I solemnly swear that I am up to a magical 2027.”
          </p>
          <h1 className="font-wizarding text-3xl sm:text-5xl text-gold-shimmer mb-6">
            The Great Hall Awaits
          </h1>

          <div className="w-full max-w-xs mb-6">
            <div className="h-2 w-full overflow-hidden rounded-full bg-amber-950/60 border border-amber-400/30">
              <div
                className="h-full bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-400 transition-all duration-150"
                style={{ width: `${loadPct}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-amber-200/60">
              Lighting floating candles &amp; tuning celesta... {loadPct}%
            </p>
          </div>

          <button
            type="button"
            disabled={loadPct < 100}
            onClick={handleEnterHall}
            className="group relative inline-flex items-center gap-2.5 rounded-full border border-amber-300/60 bg-gradient-to-r from-amber-500/30 via-yellow-500/25 to-amber-500/30 px-8 py-3.5 font-wizarding text-sm sm:text-base tracking-wider text-amber-100 shadow-[0_0_35px_rgba(212,175,55,0.45)] transition hover:scale-105 hover:bg-amber-500/40 disabled:opacity-40 cursor-pointer"
          >
            <Wand2 className="h-5 w-5 text-amber-300 transition group-hover:rotate-12" />
            <span>Cast Lumos &amp; Enter 2027</span>
          </button>
          <p className="mt-3 text-[11px] text-amber-200/50">
            Enables copyright-free Wizarding Celesta music &amp; spell sound effects
          </p>
        </div>
      )}

      {/* Floating Audio Player & FX Studio */}
      <AudioPlayerBar />
      <FXControlPanel
        fx={fx}
        onChange={setFx}
        onSummonWizard={() => setWizardTrigger((n) => n + 1)}
        onCastFireworks={() => triggerFullCelebration()}
        onPlayFinale={playMidnightFinale}
      />

      {/* Main Content */}
      <main
        className={`relative z-10 mx-auto flex max-w-6xl flex-col gap-24 px-4 pb-24 pt-20 sm:px-6 transition-opacity duration-700 ${
          finaleActive ? 'opacity-10 pointer-events-none' : 'opacity-100'
        }`}
      >
        {/* 1. HERO SECTION */}
        <section className="flex min-h-[82vh] flex-col items-center justify-center text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-[#0b0e1d]/75 px-4 py-1.5 text-xs uppercase tracking-[0.22em] text-amber-300 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Hogwarts Midnight Celebration</span>
          </div>

          <div className="relative mb-6">
            <img
              src={`${BASE}images/wizarding-crest.jpg`}
              alt="Wizarding 2027 Crest"
              className="mx-auto h-28 w-28 sm:h-36 sm:w-36 rounded-full border-2 border-amber-400/60 object-cover shadow-[0_0_60px_rgba(212,175,55,0.45)] animate-float-slow"
            />
          </div>

          <h1 className="font-wizarding text-6xl sm:text-8xl md:text-9xl font-black tracking-wider text-gold-shimmer drop-shadow-[0_6px_30px_rgba(212,175,55,0.35)]">
            2027
          </h1>
          <p className="mt-3 font-parchment text-2xl sm:text-4xl italic text-amber-100/90">
            A New Magical Chapter Begins
          </p>
          <p className="mt-3 max-w-xl text-sm sm:text-base text-amber-100/70">
            Watch the floating candles, ghosts, spell duels, and a wizard soaring across the Great Hall.
            Click anywhere in the sky to launch <em>Weasleys’ Wildfire Whiz-Bangs</em>!
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <a
              href="#sorting"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 px-6 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_25px_rgba(245,158,11,0.45)] transition hover:scale-105"
            >
              <Crown className="h-4 w-4" />
              <span>Join the Sorting Ceremony</span>
            </a>
            <button
              type="button"
              onClick={() => setWizardTrigger((n) => n + 1)}
              className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-[#0b0e1d]/80 px-6 py-3 text-sm font-medium text-amber-200 backdrop-blur-md transition hover:bg-amber-500/20 cursor-pointer"
            >
              <Wand2 className="h-4 w-4 text-amber-300" />
              <span>Summon Flying Wizard</span>
            </button>
            <button
              type="button"
              onClick={playMidnightFinale}
              className="inline-flex items-center gap-2 rounded-full border border-sky-400/40 bg-sky-950/60 px-6 py-3 text-sm font-medium text-sky-200 backdrop-blur-md transition hover:bg-sky-500/25 cursor-pointer"
            >
              <Sparkles className="h-4 w-4 text-sky-300" />
              <span>Play Hogwarts Midnight Finale</span>
            </button>
          </div>
        </section>

        {/* 2. HOGWARTS CLOCKTOWER COUNTDOWN */}
        <section id="countdown" className="mx-auto w-full max-w-4xl">
          <div className="glass-obsidian rounded-3xl p-6 sm:p-10 text-center">
            <div className="mb-2 inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-amber-300">
              <Clock className="h-4 w-4" />
              <span>{countdown.isEve ? 'New Year’s Eve Finale Active!' : 'Hogwarts Clocktower'}</span>
            </div>
            <h2 className="font-wizarding text-2xl sm:text-4xl text-amber-100 mb-8">
              Countdown to {countdown.targetYear}
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Days', val: String(countdown.days).padStart(3, '0') },
                { label: 'Hours', val: String(countdown.hours).padStart(2, '0') },
                { label: 'Minutes', val: String(countdown.minutes).padStart(2, '0') },
                { label: 'Seconds', val: String(countdown.seconds).padStart(2, '0') },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-amber-400/25 bg-black/35 p-4 sm:p-6 shadow-inner"
                >
                  <div className="font-wizarding text-4xl sm:text-5xl text-gold-shimmer">{item.val}</div>
                  <div className="mt-1 text-xs uppercase tracking-widest text-amber-200/65">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. THE THREE HALLOWS OF 2027 (UPGRADED ROTATING WISH CARDS) */}
        <section id="hallows" className="space-y-6">
          <div className="text-center">
            <h2 className="font-wizarding text-3xl sm:text-4xl text-gold-shimmer">
              The Three Hallows of 2027
            </h2>
            <p className="mt-2 text-sm text-amber-100/70">
              45 enchanted blessings rotating every 8 seconds across Beginnings, Adventures &amp; Dreams
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {(
              [
                { key: 'beginnings', badge: 'I • The Phoenix', item: WISH_CARD_PILLARS.beginnings[pillarIdx.beginnings] },
                { key: 'adventures', badge: 'II • The Marauder', item: WISH_CARD_PILLARS.adventures[pillarIdx.adventures] },
                { key: 'dreams', badge: 'III • Felix Felicis', item: WISH_CARD_PILLARS.dreams[pillarIdx.dreams] },
              ] as const
            ).map(({ key, badge, item }) => (
              <div
                key={key}
                className="glass-obsidian group relative flex flex-col justify-between rounded-3xl p-6 sm:p-7 transition duration-300 hover:-translate-y-1.5 hover:border-amber-300/60"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <span className="rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                      {badge}
                    </span>
                    <span className="font-parchment italic text-sm text-sky-300/90">✨ {item.spell}</span>
                  </div>
                  <h3 className="font-wizarding text-xl text-amber-100 mb-2">{item.title}</h3>
                  <p className="font-parchment text-lg leading-relaxed text-amber-100/85">{item.text}</p>
                </div>
                <div className="mt-5 h-px w-full bg-gradient-to-r from-transparent via-amber-400/40 to-transparent" />
              </div>
            ))}
          </div>
        </section>

        {/* 4. HOGWARTS SORTING CEREMONY & RESOLUTION ALCHEMIST */}
        <section id="sorting" className="mx-auto w-full max-w-4xl">
          <div className="glass-obsidian rounded-3xl p-6 sm:p-10">
            <div className="text-center mb-8">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1 text-xs uppercase tracking-widest text-amber-300">
                <Crown className="h-3.5 w-3.5" /> Great Hall Sorting Event
              </span>
              <h2 className="mt-3 font-wizarding text-3xl sm:text-4xl text-gold-shimmer">
                The Sorting Hat’s 2027 Prophecy
              </h2>
              <p className="mt-2 text-sm text-amber-100/75">
                Share your 2027 resolution—the Sorting Hat will assign your Hogwarts House, light the Great Hall in your House colors, and reveal your prophecy.
              </p>
            </div>

            <form onSubmit={handleSortSubmit} className="space-y-4">
              <textarea
                value={resolutionText}
                onChange={(e) => setResolutionText(e.target.value)}
                rows={3}
                maxLength={220}
                placeholder="e.g., I want to run a half-marathon, master AI engineering, or launch my side project in 2027..."
                className="w-full rounded-2xl border border-amber-400/30 bg-[#060814]/85 p-4 text-sm sm:text-base text-amber-50 placeholder:text-amber-200/40 focus:border-amber-300 focus:outline-none"
              />
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="submit"
                  disabled={isSorting}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 px-7 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_25px_rgba(245,158,11,0.4)] transition hover:scale-105 disabled:opacity-60 cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{isSorting ? 'The Sorting Hat is thinking...' : 'Sort My 2027 Goal'}</span>
                </button>
              </div>
            </form>

            {sortingResult && (
              <div
                className="mt-8 rounded-2xl border p-6 transition-all"
                style={{
                  borderColor: sortingResult.house.accentColor,
                  background: `linear-gradient(135deg, ${sortingResult.house.primaryColor}40, rgba(7,9,20,0.92))`,
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <span className="text-xs uppercase tracking-widest text-amber-200/75">Sorted Into</span>
                    <h3 className="font-wizarding text-2xl sm:text-3xl" style={{ color: sortingResult.house.accentColor }}>
                      {sortingResult.house.name}
                    </h3>
                  </div>
                  <div className="flex gap-1.5">
                    {sortingResult.house.traits.map((t) => (
                      <span
                        key={t}
                        className="rounded-full border border-white/20 bg-black/30 px-2.5 py-0.5 text-[11px] text-amber-100"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <p className="text-xs italic text-amber-200/70 mb-3">Goal: “{sortingResult.goal}”</p>
                <p className="font-parchment text-xl leading-relaxed text-amber-50 mb-4">{sortingResult.prophecy}</p>
                <div className="rounded-xl bg-black/35 px-4 py-3 text-xs sm:text-sm text-amber-200 border border-white/10">
                  <strong>First Spell to Cast:</strong> {sortingResult.actionStep}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 5. OWL POST WISHES & PERSONAL HOGWARTS SCROLL */}
        <section id="wishes" className="mx-auto w-full max-w-5xl space-y-10">
          <div className="glass-obsidian rounded-3xl p-6 sm:p-10">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div>
                <h2 className="font-wizarding text-2xl sm:text-3xl text-gold-shimmer">
                  Owl Post — 2027 Wishes
                </h2>
                <p className="text-xs sm:text-sm text-amber-100/70">
                  Curated &amp; upgraded 2027 wishes across 5 magical themes
                </p>
              </div>
              <button
                type="button"
                onClick={() => shuffleOwlWish()}
                className="inline-flex items-center gap-2 self-start rounded-full border border-amber-400/35 bg-amber-500/15 px-4 py-2 text-xs font-medium text-amber-200 hover:bg-amber-500/30 transition cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Summon New Wish</span>
              </button>
            </div>

            <div className="mb-6 flex flex-wrap gap-2">
              {(['all', 'courage', 'wisdom', 'prosperity', 'magic', 'gratitude'] as WishCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setWishCategory(cat);
                    shuffleOwlWish(cat);
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-xs capitalize transition cursor-pointer ${
                    wishCategory === cat
                      ? 'bg-amber-400 text-slate-950 font-semibold'
                      : 'border border-amber-400/25 bg-black/30 text-amber-200/80 hover:bg-amber-500/15'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <blockquote className="rounded-2xl border border-amber-400/25 bg-black/35 p-6 font-parchment text-xl sm:text-2xl italic leading-relaxed text-amber-100">
              “{owlWish.text}”
            </blockquote>

            <div className="my-8 h-px bg-gradient-to-r from-transparent via-amber-400/35 to-transparent" />

            {/* Personal Scroll Generator */}
            <form onSubmit={handleGenerateScroll} className="grid gap-4 sm:grid-cols-3 items-end">
              <div>
                <label className="mb-1.5 block text-xs uppercase tracking-wider text-amber-200/75">
                  Wizard / Witch Name
                </label>
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  maxLength={28}
                  required
                  placeholder="Enter your name..."
                  className="w-full rounded-xl border border-amber-400/30 bg-[#060814]/85 px-4 py-2.5 text-sm text-amber-50 placeholder:text-amber-200/40 focus:border-amber-300 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs uppercase tracking-wider text-amber-200/75">
                  Select House
                </label>
                <select
                  value={selectedHouse}
                  onChange={(e) => setSelectedHouse(e.target.value as HouseId)}
                  className="w-full rounded-xl border border-amber-400/30 bg-[#060814]/95 px-4 py-2.5 text-sm text-amber-50 focus:border-amber-300 focus:outline-none"
                >
                  {Object.values(HOGWARTS_HOUSES).map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} ({h.element})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg transition hover:scale-[1.02] cursor-pointer"
              >
                <ScrollText className="h-4 w-4" />
                <span>Seal Personal Scroll</span>
              </button>
            </form>

            {personalScroll && (
              <div className="mt-8 flex flex-col items-center gap-4">
                <div
                  ref={scrollCardRef}
                  className="relative w-full max-w-xl overflow-hidden rounded-2xl border-2 border-amber-400/60 p-7 sm:p-9 text-center shadow-2xl"
                  style={{
                    backgroundImage: `linear-gradient(rgba(7,9,20,0.78), rgba(7,9,20,0.88)), url(${BASE}images/great-hall-midnight.jpg)`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }}
                >
                  <p className="text-[11px] uppercase tracking-[0.28em] text-amber-300">
                    Hogwarts New Year Decree • 2027
                  </p>
                  <h3 className="mt-2 font-wizarding text-2xl sm:text-3xl text-gold-shimmer">
                    Dear {personalScroll.name}
                  </h3>
                  <p
                    className="mt-1 text-xs font-semibold uppercase tracking-widest"
                    style={{ color: personalScroll.house.accentColor }}
                  >
                    House of {personalScroll.house.name}
                  </p>
                  <p className="mt-4 font-parchment text-xl italic leading-relaxed text-amber-50">
                    “{personalScroll.wish}”
                  </p>
                  <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-red-900/60 px-4 py-1 text-[11px] text-amber-200">
                    ✦ Sealed with Felix Felicis &amp; Starlight • 2027 ✦
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadScroll}
                  className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/15 px-5 py-2 text-xs font-medium text-amber-200 hover:bg-amber-500/30 transition cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Scroll as PNG</span>
                </button>
              </div>
            )}
          </div>
        </section>

        {/* 6. MISCHIEF MANAGED FINALE & FOOTER */}
        <footer className="flex flex-col items-center gap-4 text-center pt-4">
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={playMidnightFinale}
              className="inline-flex items-center gap-2 rounded-full border border-sky-300/50 bg-sky-950/60 px-6 py-3 font-wizarding text-xs sm:text-sm text-sky-100 shadow-[0_0_25px_rgba(56,189,248,0.3)] transition hover:scale-105 cursor-pointer"
            >
              <Sparkles className="h-4 w-4 text-sky-300" />
              <span>Replay Hogwarts Midnight Finale</span>
            </button>
            <button
              type="button"
              onClick={() => triggerFullCelebration()}
              className="inline-flex items-center gap-2 rounded-full border border-amber-300/50 bg-gradient-to-r from-red-900/50 via-amber-700/40 to-sky-900/50 px-7 py-3 font-wizarding text-xs sm:text-sm text-amber-100 shadow-[0_0_30px_rgba(212,175,55,0.3)] transition hover:scale-105 cursor-pointer"
            >
              <Flame className="h-4 w-4 text-amber-300" />
              <span>Mischief Managed — Launch Finale Fireworks</span>
            </button>
          </div>
          <p className="text-xs text-amber-200/55">
            Built with Three.js (Bloom, Reflections, Motion Blur, Color Grading), GSAP, Howler.js &amp; React 19
          </p>
          <a
            href="https://github.com/ANAND-JATOTHU/new-year-wishes"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-amber-300/80 hover:text-amber-200"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>ANAND-JATOTHU/new-year-wishes</span>
          </a>
        </footer>
      </main>
    </div>
  );
}
