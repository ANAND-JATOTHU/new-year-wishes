import { Howl } from 'howler';

export interface TrackInfo {
  id: string;
  title: string;
  artist: string;
  file: string;
}

const BASE = import.meta.env.BASE_URL || '/';

export const PLAYLIST: TrackInfo[] = [
  {
    id: 'wizarding-celesta',
    title: 'Midnight at the Great Hall (Celesta Waltz)',
    artist: 'Copyright-Free Original',
    file: `${BASE}audio/wizarding-celesta.mp3`,
  },
  {
    id: 'new-year-celebration',
    title: 'New Year Celebration',
    artist: 'Bad Snacks',
    file: `${BASE}audio/new-year-celebration.mp3`,
  },
  {
    id: 'rainy-sundays',
    title: 'Rainy Sundays',
    artist: 'The 126ers',
    file: `${BASE}audio/rainy-sundays.mp3`,
  },
];

class WizardingSoundEngine {
  private howls: Map<string, Howl> = new Map();
  private currentIndex = 0;
  private isPlaying = false;
  private volume = 0.45;
  private ctx: AudioContext | null = null;
  private listeners: Set<() => void> = new Set();

  subscribe(fn: () => void) {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getHowl(index: number): Howl {
    const track = PLAYLIST[index];
    const existing = this.howls.get(track.id);
    if (existing) return existing;

    const howl = new Howl({
      src: [track.file],
      html5: true,
      loop: true,
      volume: this.volume,
      onloaderror: () => {
        // Fallback: advance if a track fails
        if (this.isPlaying) {
          this.nextTrack();
        }
      },
    });
    this.howls.set(track.id, howl);
    return howl;
  }

  startMusic() {
    this.getAudioContext();
    const howl = this.getHowl(this.currentIndex);
    if (!this.isPlaying) {
      howl.volume(0);
      howl.play();
      howl.fade(0, this.volume, 1200);
      this.isPlaying = true;
      this.notify();
    }
  }

  toggleMusic() {
    const howl = this.getHowl(this.currentIndex);
    if (this.isPlaying) {
      howl.pause();
      this.isPlaying = false;
    } else {
      this.getAudioContext();
      howl.volume(this.volume);
      howl.play();
      this.isPlaying = true;
    }
    this.notify();
  }

  nextTrack() {
    const prev = this.getHowl(this.currentIndex);
    prev.stop();
    this.currentIndex = (this.currentIndex + 1) % PLAYLIST.length;
    if (this.isPlaying) {
      const next = this.getHowl(this.currentIndex);
      next.volume(0);
      next.play();
      next.fade(0, this.volume, 900);
    }
    this.notify();
  }

  setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    const howl = this.howls.get(PLAYLIST[this.currentIndex].id);
    if (howl) howl.volume(this.volume);
    this.notify();
  }

  getState() {
    return {
      isPlaying: this.isPlaying,
      volume: this.volume,
      track: PLAYLIST[this.currentIndex],
      trackIndex: this.currentIndex,
      totalTracks: PLAYLIST.length,
    };
  }

  // Synthesized magical SFX (zero external files, instant response)
  playLumosSpell() {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.06);
      osc.frequency.exponentialRampToValueAtTime(f * 1.03, now + idx * 0.06 + 0.5);
      gain.gain.setValueAtTime(0.001, now + idx * 0.06);
      gain.gain.linearRampToValueAtTime(0.11, now + idx * 0.06 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.06 + 0.7);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.75);
    });
  }

  playSortingChime() {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [329.63, 493.88, 659.25, 987.77].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.09);
      gain.gain.setValueAtTime(0.001, now + i * 0.09);
      gain.gain.linearRampToValueAtTime(0.13, now + i * 0.09 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.09 + 1.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 1.15);
    });
  }

  playFireworkBurst() {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Soft low thump + high sparkle
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.22);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  }
}

export const soundEngine = new WizardingSoundEngine();
