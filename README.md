# Happy New Year 2027 — Wizarding Great Hall Celebration

An interactive, Harry Potter–inspired **New Year 2027** celebration website featuring real 3D models, floating candles, a roaming flying wizard, a live midnight countdown clock, an animated wax-seal Owl Post letter, the 3D Sorting Hat ceremony, over 115 curated wishes, and a continuous midnight fireworks finale.

![Year 2027](https://img.shields.io/badge/Year-2027-d4af37?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Live-22c55e?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-3b82f6?style=for-the-badge)

## Live Demo

**[https://anand-jatothu.github.io/new-year-wishes/](https://anand-jatothu.github.io/new-year-wishes/)**

---

## Highlights & Sections

1. **Castle Entrance Gate** — Full-bleed midnight castle artwork with Hogwarts crest and **Enter the Great Hall** button (unlocks music seamlessly).
2. **Hero `2027`** — Visible Great Hall backdrop framed by real **3D floating glass hurricane candles** (`GlassHurricaneCandleHolder.glb`), warm flickering flames, firework sparks, and a **small roaming wizard on a broomstick** flying along varied background paths.
3. **Hogwarts Clocktower Countdown + Live Clock Mode** — Real-time countdown to **January 1, 2027** plus an interactive **Countdown Clock** button that opens a full-screen ornate clock (with a **Preview 10s** mode). At **12:00:00 AM**, the clock chimes, **shrinks into a small corner clock badge**, and launches continuous fireworks until you click **Return to Celebration**.
4. **Three Blessings (`Beginnings · Adventures · Dreams`)** — 45 rotating blessings paired with distinct artwork (*Fawkes, Midnight Express, Ravenclaw*).
5. **What's Your 2027 Resolution?** — Goal input with keyword-matched motivation across 8 themes and a one-click shortcut to **Ask the Sorting Hat Too**.
6. **The Sorting Ceremony** — Interactive **3D Sorting Hat** (`sorting-hat/scene.gltf`) that thinks, reacts, assigns your Hogwarts House, and illuminates the celebration in your house colors.
7. **Make Your Wish** — Rotating wish spinner (**🔄 New Wish**, auto-cycles every 15s) plus a personalized name wish generator with **Copy** and **Seal in Owl Post Letter**.
8. **Your Sealed 2027 Letter** — Lottie owl delivery animation, floating feather, clickable crimson wax seal that breaks open, unfolding parchment letter with calligraphy reveal, **Save Letter (PNG)**, and **Close & Reseal**.
9. **2027 Wishes & Messages Library** — 70 searchable, filterable wishes across 7 categories (*Family & Home, Close Friends, Love & Partner, Career & Success, Wisdom & Peace, Wizarding & Magical, Short Toasts*) with **Save (Favorites)**, **Copy**, **WhatsApp Share**, and **Seal**.
10. **Continuous Midnight Celebration Finale** — Auto-triggers at 12:00 AM (even on the Entrance Gate or during the first 10 minutes of Jan 1) and replays anytime via **Midnight Castle Show** / **Replay Midnight Celebration**. Features dense multi-shell fireworks with explosion audio, golden star confetti cannons, 18 rising sky lanterns, rotating golden magic circle, shooting stars, soaring golden phoenix, and 3D Patronus Stag (`stag.glb`).

## Music Playlist

Compact floating music button in the top-right corner (click to expand Play/Pause, Next Melody, Volume):
1. **Harry Potter Theme (Celesta Waltz)** — Original copyright-free celesta & strings arrangement
2. **New Year Celebration** — Bad Snacks

---

## Project Structure

```text
new-year-wishes/
├── .github/workflows/deploy.yml   # Auto-deploy build to GitHub Pages
├── public/
│   ├── assets/
│   │   ├── celebration/           # Fireworks SFX, clock tick/chime, lantern, circle, phoenix
│   │   ├── images/                # Castle, express, house scenes, transparent flying wizard
│   │   ├── letter/                # Wax seal, parchment, envelope, crest, fonts, owl Lottie JSON
│   │   └── models/                # 3D GLB/GLTF models (candle, sorting-hat, stag)
│   ├── audio/                     # Background MP3 tracks
│   └── images/                    # Great Hall & 2027 crest artwork
├── src/
│   ├── audio/soundEngine.ts       # Playlist & spell sound effects
│   ├── components/                # Audio bar, flying wizard, clock, finale, letter, wishes
│   ├── data/wishes.ts             # 115+ wishes, house sorting & motivation logic
│   └── three/WizardingScene.tsx   # Transparent 3D overlay (candles, stag, dust, fireworks)
├── CREDITS.md                     # Open-source 3D model, art & audio attributions
└── package.json
```

---

## Local Development & Deployment

```bash
npm install
npm run dev      # Local preview at http://localhost:5173/new-year-wishes/
npm run build    # Type-check & production bundle into dist/
```

For GitHub Pages, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. Every push to `main` builds and deploys automatically via [.github/workflows/deploy.yml](.github/workflows/deploy.yml).

## Credits & Rollback Branches

- Third-party MIT and CC-BY-4.0 asset attributions are listed in [CREDITS.md](CREDITS.md).
- Rollback history preserved via branch `v1-2026-backup` and tag `v2-procedural-backup`.
