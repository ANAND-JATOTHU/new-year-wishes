import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Sparkles,
  Wand2,
  Flame,
  Crown,
  Heart,
  Copy,
  Check,
  Search,
  Share2,
  Clock,
  Mail,
} from 'lucide-react';
import { WizardingScene } from './three/WizardingScene';
import { SortingHat3D } from './components/SortingHat3D';
import { FlyingWizard } from './components/FlyingWizard';
import { MagicLetter } from './components/MagicLetter';
import { MidnightFinale } from './components/MidnightFinale';
import { CountdownClockOverlay } from './components/CountdownClockOverlay';
import { ResolutionSection } from './components/ResolutionSection';
import { MakeYourWishSection } from './components/MakeYourWishSection';
import { MagicOverlayCanvas } from './components/MagicOverlayCanvas';
import { AudioPlayerBar } from './components/AudioPlayerBar';
import { soundEngine } from './audio/soundEngine';
import {
  HOGWARTS_HOUSES,
  WISH_CARD_PILLARS,
  WISH_CATEGORIES,
  WISH_LIBRARY,
  sortResolution,
  type HogwartsHouse,
  type HouseId,
  type WishCategory,
} from './data/wishes';

const BASE = import.meta.env.BASE_URL || '/';

function useCountdown() {
  // Pin target year on mount so diff cleanly hits 0 at midnight instead of jumping to next year
  const pinnedTargetRef = useRef<{ year: number; ts: number } | null>(null);
  if (!pinnedTargetRef.current) {
    const now = new Date();
    const isNewYearsMorning = now.getMonth() === 0 && now.getDate() === 1 && now.getHours() === 0 && now.getMinutes() < 15;
    const year = isNewYearsMorning ? now.getFullYear() : now.getFullYear() + 1;
    pinnedTargetRef.current = { year, ts: new Date(year, 0, 1, 0, 0, 0).getTime() };
  }

  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    diffMs: Math.max(0, pinnedTargetRef.current.ts - Date.now()),
    targetYear: pinnedTargetRef.current.year,
    isEve: false,
    isMidnightWindow: false,
  });

  useEffect(() => {
    const update = () => {
      const target = pinnedTargetRef.current!;
      const now = new Date();
      const diff = Math.max(0, target.ts - now.getTime());
      const isMidnightWindow =
        diff === 0 || (now.getMonth() === 0 && now.getDate() === 1 && now.getHours() === 0 && now.getMinutes() < 10);
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
        diffMs: diff,
        targetYear: target.year,
        isEve: diff < 24 * 60 * 60 * 1000,
        isMidnightWindow,
      });
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  return timeLeft;
}

export default function App() {
  const [entered, setEntered] = useState(false);
  const [houseGlowHex, setHouseGlowHex] = useState(0xf6c453);
  const [wizardTrigger, setWizardTrigger] = useState(0);
  const [fireworkTrigger, setFireworkTrigger] = useState(0);
  const [finaleActive, setFinaleActive] = useState(false);
  const [clockOpen, setClockOpen] = useState(false);
  const midnightTriggeredRef = useRef(false);

  // Rotating 45 blessings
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

  // Sorting Ceremony
  const [resolutionText, setResolutionText] = useState('');
  const [isSorting, setIsSorting] = useState(false);
  const [sortingResult, setSortingResult] = useState<{
    house: HogwartsHouse;
    prophecy: string;
    actionStep: string;
    goal: string;
  } | null>(null);

  // Magic Letter Recipient
  const [letterName, setLetterName] = useState('Friend');
  const [letterHouse, setLetterHouse] = useState<HouseId>('gryffindor');
  const [letterWish, setLetterWish] = useState(HOGWARTS_HOUSES.gryffindor.newYearBlessing);

  // 70+ Wishes Wall (Filter + Search + Favorites + Copy)
  const [category, setCategory] = useState<WishCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('ny2027_favs') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('ny2027_favs', JSON.stringify(favorites));
    } catch {}
  }, [favorites]);

  const filteredWishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return WISH_LIBRARY.filter((w) => {
      if (showFavoritesOnly && !favorites.includes(w.id)) return false;
      if (category !== 'all' && w.category !== category) return false;
      if (q && !w.text.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [category, searchQuery, showFavoritesOnly, favorites]);

  const countdown = useCountdown();

  const playMidnightFinale = () => {
    setFinaleActive(true);
    setWizardTrigger((n) => n + 1);
    soundEngine.playLumosSpell();
  };

  // Auto-trigger continuous Midnight Celebration at 12:00 AM (even if still on Entrance Gate)
  useEffect(() => {
    if (!midnightTriggeredRef.current && countdown.isMidnightWindow) {
      midnightTriggeredRef.current = true;
      setEntered(true);
      setClockOpen(false);
      playMidnightFinale();
    }
  }, [countdown.isMidnightWindow]);

  const handleEnter = () => {
    setEntered(true);
    soundEngine.playLumosSpell();
    soundEngine.startMusic();
    setFireworkTrigger((n) => n + 1);
    setWizardTrigger((n) => n + 1);
  };

  const handleSort = (e: React.FormEvent) => {
    e.preventDefault();
    const goal = resolutionText.trim() || 'Step boldly into a magical 2027';
    setIsSorting(true);
    soundEngine.playLumosSpell();
    window.setTimeout(() => {
      const res = sortResolution(goal);
      setSortingResult({ ...res, goal });
      setHouseGlowHex(res.house.glowHex);
      setLetterHouse(res.house.id);
      setLetterWish(res.house.newYearBlessing);
      setIsSorting(false);
      soundEngine.playSortingChime();
      setFireworkTrigger((n) => n + 1);
      setResolutionText('');
    }, 1150);
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  const toggleFav = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden text-amber-50">
      {/* Transparent 3D Candles, Patronus Stag, Golden Dust & Multi-Layer Fireworks */}
      <WizardingScene
        houseGlowHex={houseGlowHex}
        finaleActive={finaleActive}
        fireworkTrigger={fireworkTrigger}
      />

      {/* Wand Spark Trail & Click-Anywhere Fireworks */}
      <MagicOverlayCanvas
        fireworkTrigger={fireworkTrigger}
        houseColor={sortingResult?.house.accentColor}
      />

      {/* Crisp Flying Wizard on Broomstick (random + on demand) */}
      {entered && <FlyingWizard summonTrigger={wizardTrigger} />}

      {/* Minimal Floating Music Control */}
      {entered && <AudioPlayerBar />}

      {/* ENTRANCE GATE — Clearly visible Castle at Night */}
      {!entered && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6 text-center"
          style={{
            backgroundImage: `linear-gradient(rgba(6,8,18,0.42), rgba(6,8,18,0.68)), url(${BASE}assets/images/castle-front.jpg)`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <img
            src={`${BASE}assets/letter/hogwarts-crest.png`}
            alt="Hogwarts Crest"
            className="mb-5 h-28 w-28 sm:h-36 sm:w-36 object-contain drop-shadow-[0_0_32px_rgba(246,196,83,0.65)] animate-float-slow"
          />
          <p className="font-letter text-2xl sm:text-3xl text-amber-200 drop-shadow mb-2">
            You are cordially invited to
          </p>
          <h1 className="font-wizarding text-4xl sm:text-6xl font-black text-gold-shimmer drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]">
            New Year 2027
          </h1>
          <p className="mt-3 max-w-md font-parchment text-xl italic text-amber-50/90 drop-shadow">
            Step through the castle doors for candlelight, midnight owl post, and a year of quiet wonder.
          </p>
          <button
            type="button"
            onClick={handleEnter}
            className="mt-8 inline-flex items-center gap-2.5 rounded-full border border-amber-300/70 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 px-9 py-3.5 font-wizarding text-sm sm:text-base font-bold text-slate-950 shadow-[0_0_40px_rgba(246,196,83,0.55)] transition hover:scale-105 cursor-pointer"
          >
            <Wand2 className="h-5 w-5" />
            <span>Enter the Great Hall</span>
          </button>
        </div>
      )}

      {/* GRAND MIDNIGHT CELEBRATION (Dense fireworks, sky lanterns, confetti, magic circle, phoenix) */}
      <MidnightFinale active={finaleActive} onClose={() => setFinaleActive(false)} />

      {/* FULL-SCREEN LIVE COUNTDOWN CLOCK -> shrinks to mini corner clock & fireworks at 12 */}
      <CountdownClockOverlay
        open={clockOpen}
        targetYear={countdown.targetYear}
        realDiffMs={countdown.diffMs}
        onClose={() => setClockOpen(false)}
        onMidnightHit={() => {
          setClockOpen(false);
          playMidnightFinale();
        }}
      />

      {/* SECTION 1 — HERO (Great Hall Midnight clearly visible!) */}
      <section
        className="relative flex min-h-screen flex-col items-center justify-center px-5 py-24 text-center overflow-hidden"
      >
        <div
          className="absolute inset-0 z-0 animate-ken-burns"
          style={{
            backgroundImage: `linear-gradient(rgba(6,8,18,0.28), rgba(6,8,18,0.58)), url(${BASE}images/great-hall-midnight.jpg)`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="relative z-20 mx-auto flex max-w-4xl flex-col items-center">
          <img
            src={`${BASE}images/wizarding-crest.jpg`}
            alt="2027 Emblem"
            className="mb-5 h-24 w-24 sm:h-32 sm:w-32 rounded-full border-2 border-amber-300/70 object-cover shadow-[0_0_45px_rgba(246,196,83,0.5)] animate-float-slow"
          />
          <p className="font-letter text-2xl sm:text-3xl text-amber-200 drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">
            Welcome to the Great Hall
          </p>
          <h1 className="font-wizarding text-7xl sm:text-9xl font-black tracking-wider text-gold-shimmer drop-shadow-[0_8px_36px_rgba(0,0,0,0.85)]">
            2027
          </h1>
          <p className="mt-2 max-w-xl font-parchment text-2xl sm:text-3xl italic text-amber-50 drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)]">
            May the year ahead shine brighter than a thousand floating candles.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <a
              href="#letter"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 px-6 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_26px_rgba(246,196,83,0.5)] transition hover:scale-105"
            >
              <Mail className="h-4 w-4" />
              <span>Open Your 2027 Letter</span>
            </a>
            <button
              type="button"
              onClick={() => setWizardTrigger((n) => n + 1)}
              className="inline-flex items-center gap-2 rounded-full border border-amber-300/55 bg-black/50 px-6 py-3 text-sm font-medium text-amber-100 backdrop-blur-md transition hover:bg-amber-500/25 cursor-pointer"
            >
              <Wand2 className="h-4 w-4 text-amber-300" />
              <span>Send the Wizard</span>
            </button>
            <button
              type="button"
              onClick={playMidnightFinale}
              className="inline-flex items-center gap-2 rounded-full border border-sky-300/55 bg-sky-950/60 px-6 py-3 text-sm font-medium text-sky-100 backdrop-blur-md transition hover:bg-sky-500/30 cursor-pointer"
            >
              <Sparkles className="h-4 w-4 text-sky-300" />
              <span>Midnight Castle Show</span>
            </button>
          </div>
          <p className="mt-6 text-xs text-amber-100/80 drop-shadow">
            Tap anywhere in the night sky to launch fireworks
          </p>
        </div>
      </section>

      {/* SECTION 2 — CLOCKTOWER COUNTDOWN (Night Castle Panorama clearly visible!) */}
      <section
        id="countdown"
        className="relative flex items-center justify-center px-5 py-24"
        style={{
          backgroundImage: `linear-gradient(rgba(6,8,18,0.45), rgba(6,8,18,0.62)), url(${BASE}assets/images/castle-panorama-midnight.jpg)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
        }}
      >
        <div className="relative z-20 card-velvet mx-auto w-full max-w-4xl rounded-3xl p-7 sm:p-11 text-center">
          <div className="mb-2 inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-amber-300">
            <Clock className="h-4 w-4" />
            <span>{countdown.isEve ? 'Midnight Approaches' : 'The Clocktower Counts Down'}</span>
          </div>
          <h2 className="font-wizarding text-3xl sm:text-5xl text-gold-shimmer mb-8">
            Until {countdown.targetYear}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Days', val: String(countdown.days).padStart(3, '0') },
              { label: 'Hours', val: String(countdown.hours).padStart(2, '0') },
              { label: 'Minutes', val: String(countdown.minutes).padStart(2, '0') },
              { label: 'Seconds', val: String(countdown.seconds).padStart(2, '0') },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-amber-300/30 bg-black/45 p-5 shadow-inner">
                <div className="font-wizarding text-4xl sm:text-5xl text-amber-100">{item.val}</div>
                <div className="mt-1 text-xs uppercase tracking-widest text-amber-200/75">{item.label}</div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setClockOpen(true)}
            className="mt-7 inline-flex items-center gap-2 rounded-full border border-amber-300/50 bg-amber-500/20 px-6 py-2.5 text-sm font-medium text-amber-100 backdrop-blur-md transition hover:scale-105 hover:bg-amber-500/35 cursor-pointer"
          >
            <Clock className="h-4 w-4 text-amber-300" />
            <span>Open Countdown Clock</span>
          </button>
        </div>
      </section>

      {/* SECTION 3 — 3 ARTWORK PILLARS (Fawkes, Midnight Express, Ravenclaw) */}
      <section className="relative px-5 py-24 bg-[#090c18]">
        <div className="relative z-20 mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <p className="font-letter text-2xl text-amber-300">Three Blessings for the Year</p>
            <h2 className="font-wizarding text-3xl sm:text-5xl text-gold-shimmer">
              Beginnings · Adventures · Dreams
            </h2>
          </div>

          <div className="grid gap-7 md:grid-cols-3">
            {(
              [
                {
                  key: 'beginnings',
                  title: 'New Beginnings',
                  img: `${BASE}assets/images/fawkes.jpg`,
                  item: WISH_CARD_PILLARS.beginnings[pillarIdx.beginnings],
                },
                {
                  key: 'adventures',
                  title: 'Bold Adventures',
                  img: `${BASE}assets/images/midnight-express.jpg`,
                  item: WISH_CARD_PILLARS.adventures[pillarIdx.adventures],
                },
                {
                  key: 'dreams',
                  title: 'Grand Dreams',
                  img: `${BASE}assets/images/ravenclaw.jpg`,
                  item: WISH_CARD_PILLARS.dreams[pillarIdx.dreams],
                },
              ] as const
            ).map(({ key, title, img, item }) => (
              <article
                key={key}
                className="group overflow-hidden rounded-3xl border border-amber-300/35 bg-[#0f1326]/90 shadow-2xl transition duration-300 hover:-translate-y-2"
              >
                <div className="relative h-52 overflow-hidden">
                  <img
                    src={img}
                    alt={title}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0f1326] via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-4 rounded-full border border-amber-300/40 bg-black/55 px-3 py-1 text-[11px] uppercase tracking-wider text-amber-200 backdrop-blur-sm">
                    {item.blessing}
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="font-wizarding text-xl text-amber-100">{item.title}</h3>
                  <p className="mt-2 font-parchment text-xl leading-relaxed text-amber-100/85">{item.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* NEW SECTION — WHAT'S YOUR 2027 RESOLUTION? */}
      <ResolutionSection
        onSpark={() => setFireworkTrigger((n) => n + 1)}
        onSendToSorting={(goal) => {
          setResolutionText(goal);
          document.getElementById('sorting')?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* SECTION 4 — THE SORTING CEREMONY (Potions/Library Backdrop + REAL 3D Sorting Hat!) */}
      <section
        id="sorting"
        className="relative px-5 py-24"
        style={{
          backgroundImage: `linear-gradient(rgba(8,10,18,0.52), rgba(8,10,18,0.68)), url(${BASE}assets/images/potions.jpg)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="relative z-20 card-velvet mx-auto max-w-4xl rounded-3xl p-7 sm:p-11">
          <div className="grid items-center gap-8 md:grid-cols-2">
            <div className="flex flex-col items-center text-center">
              <SortingHat3D thinking={isSorting} accentHex={houseGlowHex} />
              <p className="font-letter text-2xl text-amber-200">
                {isSorting ? '“Hmm, difficult... very difficult...”' : 'Speak your hope for 2027'}
              </p>
            </div>

            <div>
              <div className="mb-2 inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-amber-300">
                <Crown className="h-4 w-4" /> The Sorting Ceremony
              </div>
              <h2 className="font-wizarding text-2xl sm:text-4xl text-gold-shimmer mb-3">
                Which House Holds Your Year?
              </h2>
              <p className="font-parchment text-lg text-amber-100/85 mb-5">
                Whisper one resolution or dream below, and watch the Hat reveal your guiding house for 2027.
              </p>

              <form onSubmit={handleSort} className="space-y-4">
                <textarea
                  value={resolutionText}
                  onChange={(e) => setResolutionText(e.target.value)}
                  rows={3}
                  maxLength={220}
                  placeholder="I hope to travel more, grow my craft, stay healthy..."
                  className="w-full rounded-2xl border border-amber-300/35 bg-black/50 p-4 text-sm text-amber-50 placeholder:text-amber-200/45 focus:border-amber-300 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isSorting}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 px-7 py-3 text-sm font-semibold text-slate-950 shadow-lg transition hover:scale-105 disabled:opacity-60 cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{isSorting ? 'Listening carefully...' : 'Reveal My House'}</span>
                </button>
              </form>
            </div>
          </div>

          {sortingResult && (
            <div
              className="mt-8 rounded-2xl border p-6"
              style={{
                borderColor: sortingResult.house.accentColor,
                background: `linear-gradient(135deg, ${sortingResult.house.primaryColor}55, rgba(8,10,20,0.85))`,
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <h3 className="font-wizarding text-2xl sm:text-3xl" style={{ color: sortingResult.house.accentColor }}>
                  {sortingResult.house.name}!
                </h3>
                <div className="flex gap-1.5">
                  {sortingResult.house.traits.map((t) => (
                    <span key={t} className="rounded-full bg-black/35 px-3 py-0.5 text-xs text-amber-100">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <p className="font-parchment text-xl italic text-amber-50 mb-3">{sortingResult.prophecy}</p>
              <p className="text-sm text-amber-200/90">
                <strong>First step:</strong> {sortingResult.actionStep}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* NEW SECTION — MAKE YOUR WISH */}
      <MakeYourWishSection
        onSpark={() => setFireworkTrigger((n) => n + 1)}
        onSealInLetter={(n, w) => {
          setLetterName(n);
          setLetterWish(w);
          document.getElementById('letter')?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* SECTION 5 — ANIMATED OWL POST MAGIC LETTER */}
      <section
        id="letter"
        className="relative px-5 py-24"
        style={{
          backgroundImage: `linear-gradient(rgba(10,10,18,0.68), rgba(14,12,22,0.78)), url(${BASE}assets/images/midnight-express.jpg)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="relative z-20 mx-auto max-w-4xl">
          <div className="text-center mb-8">
            <p className="font-letter text-3xl text-amber-300">By Midnight Owl Post</p>
            <h2 className="font-wizarding text-3xl sm:text-5xl text-gold-shimmer">
              Your Sealed 2027 Letter
            </h2>
          </div>

          <div className="card-velvet mb-8 rounded-2xl p-5 grid gap-4 sm:grid-cols-3">
            <input
              type="text"
              value={letterName}
              onChange={(e) => setLetterName(e.target.value)}
              maxLength={32}
              placeholder="Recipient name..."
              className="rounded-xl border border-amber-300/30 bg-black/45 px-4 py-2.5 text-sm text-amber-50 placeholder:text-amber-200/45 focus:border-amber-300 focus:outline-none"
            />
            <select
              value={letterHouse}
              onChange={(e) => {
                const h = e.target.value as HouseId;
                setLetterHouse(h);
                setLetterWish(HOGWARTS_HOUSES[h].newYearBlessing);
                setHouseGlowHex(HOGWARTS_HOUSES[h].glowHex);
              }}
              className="rounded-xl border border-amber-300/30 bg-[#0d1020] px-4 py-2.5 text-sm text-amber-50 focus:border-amber-300 focus:outline-none"
            >
              {Object.values(HOGWARTS_HOUSES).map((h) => (
                <option key={h.id} value={h.id}>
                  House of {h.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={letterWish}
              onChange={(e) => setLetterWish(e.target.value)}
              maxLength={200}
              placeholder="Custom blessing message..."
              className="rounded-xl border border-amber-300/30 bg-black/45 px-4 py-2.5 text-sm text-amber-50 placeholder:text-amber-200/45 focus:border-amber-300 focus:outline-none"
            />
          </div>

          <MagicLetter
            recipientName={letterName}
            house={HOGWARTS_HOUSES[letterHouse]}
            wishText={letterWish}
            onOpen={() => setFireworkTrigger((n) => n + 1)}
          />
        </div>
      </section>

      {/* SECTION 6 — 70+ SEARCHABLE & SHAREABLE NEW YEAR WISHES WALL */}
      <section id="wishes" className="relative bg-[#0b0d19] px-5 py-24">
        <div className="relative z-20 mx-auto max-w-6xl">
          <div className="mb-10 text-center">
            <p className="font-letter text-3xl text-amber-300">Over a Hundred Blessings to Share</p>
            <h2 className="font-wizarding text-3xl sm:text-5xl text-gold-shimmer">
              2027 Wishes &amp; Messages
            </h2>
            <p className="mt-2 font-parchment text-xl text-amber-100/75">
              Save your favorites, seal any wish inside your letter, or share it directly with someone dear.
            </p>
          </div>

          {/* Search & Category Controls */}
          <div className="mb-8 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <div className="relative w-full max-w-sm">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-300/70" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search wishes..."
                  className="w-full rounded-full border border-amber-300/30 bg-black/45 py-2.5 pl-10 pr-4 text-sm text-amber-50 placeholder:text-amber-200/45 focus:border-amber-300 focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => setShowFavoritesOnly((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-medium transition cursor-pointer ${
                  showFavoritesOnly
                    ? 'bg-rose-500 text-white'
                    : 'border border-amber-300/30 bg-black/40 text-amber-100 hover:bg-amber-400/15'
                }`}
              >
                <Heart className="h-3.5 w-3.5" fill={showFavoritesOnly ? 'currentColor' : 'none'} />
                <span>Saved ({favorites.length})</span>
              </button>
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              {WISH_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`rounded-full px-4 py-1.5 text-xs transition cursor-pointer ${
                    category === cat.id
                      ? 'bg-amber-400 font-semibold text-slate-950'
                      : 'border border-amber-300/25 bg-black/35 text-amber-100/85 hover:bg-amber-400/15'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredWishes.map((w) => {
              const isFav = favorites.includes(w.id);
              const waUrl = `https://wa.me/?text=${encodeURIComponent(w.text)}`;
              return (
                <div
                  key={w.id}
                  className="card-velvet flex flex-col justify-between rounded-2xl p-5 transition hover:border-amber-300/60"
                >
                  <p className="font-parchment text-lg leading-relaxed text-amber-50">“{w.text}”</p>
                  <div className="mt-4 flex items-center justify-between border-t border-amber-300/15 pt-3 text-xs">
                    <span className="capitalize text-amber-300/80">{w.category}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleFav(w.id)}
                        aria-label="Save wish"
                        className="rounded-full p-1.5 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                      >
                        <Heart className="h-3.5 w-3.5" fill={isFav ? 'currentColor' : 'none'} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy(w.id, w.text)}
                        aria-label="Copy wish"
                        className="rounded-full p-1.5 text-amber-200 hover:bg-amber-400/20 cursor-pointer"
                      >
                        {copiedId === w.id ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Share wish"
                        className="rounded-full p-1.5 text-emerald-300 hover:bg-emerald-500/20"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setLetterWish(w.text);
                          document.getElementById('letter')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="rounded-full border border-amber-300/30 px-2.5 py-0.5 text-[11px] text-amber-200 hover:bg-amber-400/20 cursor-pointer"
                      >
                        Seal
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 7 — MIDNIGHT FINALE FOOTER */}
      <footer
        className="relative flex flex-col items-center justify-center gap-5 px-5 py-24 text-center"
        style={{
          backgroundImage: `linear-gradient(rgba(6,8,18,0.45), rgba(6,8,18,0.72)), url(${BASE}assets/images/castle-panorama-midnight.jpg)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <p className="font-letter text-3xl text-amber-200">Mischief Managed</p>
        <h2 className="font-wizarding text-3xl sm:text-5xl text-gold-shimmer">
          Wishing You a Magical 2027
        </h2>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={playMidnightFinale}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 px-7 py-3 text-sm font-semibold text-slate-950 shadow-xl transition hover:scale-105 cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            <span>Replay Midnight Celebration</span>
          </button>
          <button
            type="button"
            onClick={() => setFireworkTrigger((n) => n + 1)}
            className="inline-flex items-center gap-2 rounded-full border border-amber-300/55 bg-black/50 px-7 py-3 text-sm font-medium text-amber-100 backdrop-blur-md transition hover:bg-amber-500/25 cursor-pointer"
          >
            <Flame className="h-4 w-4 text-amber-300" />
            <span>Launch Fireworks</span>
          </button>
        </div>
        <p className="mt-6 font-parchment text-lg italic text-amber-100/75">
          With warmth, wonder, and brightest wishes for every day of 2027.
        </p>
      </footer>
    </div>
  );
}
