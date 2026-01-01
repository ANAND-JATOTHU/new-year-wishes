# 🎊 Happy New Year 2026 - Immersive Celebration Website

An award-worthy, fully interactive New Year celebration website featuring stunning 3D graphics, dynamic animations, AI-powered motivational responses, and progressive countdown features.

![New Year 2026](https://img.shields.io/badge/Year-2026-blueviolet?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Live-success?style=for-the-badge)

## ✨ Live Demo

[View Live Demo](#) *(Add your GitHub Pages link here)*

---

## 🎯 Features

### 🎆 Core Celebrations
- **Cinematic Preloader** - Animated progress bar with particle explosion
- **3D Background** - Interactive Three.js particle globe with ambient effects
- **Liquid Metal Typography** - Stunning "2026" hero text with gradient animations
- **Interactive Fireworks** - Click anywhere to launch custom fireworks
- **Automatic Fireworks** - Continuous ambient firework displays

### ⏰ Smart Countdown System
- Real-time countdown to next New Year (works for all future years)
- **Special New Year's Eve Mode** (<24 hours to midnight):
  - Progressive firework intensification
  - <6 hours: Increased frequency
  - <1 hour: Maximum fireworks!
  - Midnight: Epic 100-firework celebration

### 🎴 Dynamic Content
- **30 Rotating Wish Messages** (10 per category)
- Categories: Beginnings, Adventures, Dreams
- Messages rotate every 8 seconds with smooth animations

### 🎯 AI-Powered Features
- **Resolution Generator** - Input your 2026 goals
- **Contextual Motivation** - AI-matched responses based on keywords:
  - Fitness, Learning, Finance, Career, Mental Health, and more
- **Random Wishes API** - Inspirational quotes from Quotable API
- Auto-refresh every 15 seconds

### 🎵 Audio Experience
- Background celebration music (copyright-free)
- Two tracks: "New Year - Bad Snacks" & "Rainy Sundays"
- Web Audio API fallback with melodic tones
- Mute/unmute toggle

### 🎨 Visual Design
- **Neon Future & Glassmorphism** theme
- Deep space violet background (#050510)
- Vibrant neon gradients (cyan, magenta, lime, pink)
- Frosted glass effects throughout
- Responsive design for all devices

---

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/happy-new-year-2026.git
cd happy-new-year-2026
```

### 2. Open Locally
Simply open `index.html` in your browser. No build process required!

### 3. Deploy to GitHub Pages
1. Go to your repository settings
2. Navigate to **Pages**
3. Select **main** branch
4. Save and your site will be live!

---

## 📁 Project Structure

```
happy-new-year-2026/
├── index.html               # Main HTML file
├── style.css                # Complete styling (21KB)
├── script.js                # All functionality (35KB)
├── New Year - Bad Snacks.mp3      # Primary background music
├── Rainy Sundays - The 126ers.mp3 # Fallback music
├── MUSIC_GUIDE.md          # Music sources & licenses
└── README.md               # This file
```

---

## 🛠️ Technologies Used

### Core
- **HTML5** - Semantic structure
- **CSS3** - Modern styling with custom properties
- **JavaScript (ES6+)** - Vanilla JS, no frameworks

### Libraries
- **Three.js** (r128) - 3D graphics and particle systems
- **GSAP** (3.12.2) - Smooth animations
- **ScrollTrigger** (3.12.2) - Scroll-based animations
- **VanillaTilt.js** (1.8.1) - 3D card tilt effects

### APIs
- **Quotable API** - Inspirational quotes integration
- **Web Audio API** - Music playback and synthesis
- **Date API** - Countdown calculations

### Fonts
- **Orbitron** - Futuristic display font
- **Exo 2** - Modern sans-serif

---

## 🎨 Color Palette

```css
--bg-primary: #050510      /* Deep space violet */
--neon-cyan: #00ffff       /* Electric cyan */
--neon-magenta: #ff00ff    /* Vibrant magenta */
--neon-lime: #ccff00       /* Electric lime */
--neon-pink: #ff0080       /* Hot pink */
--neon-blue: #0080ff       /* Bright blue */
```

---

## 📱 Browser Support

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ Opera 76+

**Note**: Older browsers may have limited support for Web Audio API and CSS backdrop-filter.

---

## 🎵 Music Credits

- **"New Year - Bad Snacks"** - Available from YouTube Audio Library (No attribution required)
- **"Rainy Sundays - The 126ers"** - Available from YouTube Audio Library (No attribution required)

See `MUSIC_GUIDE.md` for more copyright-free music sources.

---

## ⚡ Performance

- **Optimized Animations**: RequestAnimationFrame for smooth 60fps
- **Efficient Particle Systems**: Automatic cleanup to prevent memory leaks
- **Lazy Loading**: Resources loaded progressively
- **Small Footprint**: ~65KB total (HTML+CSS+JS, excluding music)
- **No Build Required**: Pure vanilla code, works instantly

---

## 🎯 Features Breakdown

### New Year's Eve Mode
When countdown shows less than 24 hours:
```javascript
const totalHours = days * 24 + hours;
if (totalHours < 24) {
    // Activates special mode
    // Progressive firework intensification
    // Visual countdown enhancements
}
```

### Resolution Generator Keywords
- **Fitness**: fit, gym, exercise, workout, health, weight, run, train
- **Learning**: learn, study, skill, course, read, book
- **Finance**: save, money, financial, budget, invest, debt
- **Career**: career, job, promotion, business, work
- **Wellness**: happy, happiness, joy, positive, mental, peace

---

## 🤝 Contributing

Contributions are welcome! Feel free to:
1. Fork the project
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the **MIT License** - see below:

```
MIT License

Copyright (c) 2026 [Your Name]

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 🌟 Acknowledgments

- Three.js community for amazing 3D capabilities
- GSAP for smooth animation library
- YouTube Audio Library for copyright-free music
- Quotable API for inspirational quotes
- Google Fonts for beautiful typography

---

## 📧 Contact

**Your Name** - [@yourusername](https://twitter.com/yourusername)

Project Link: [https://github.com/yourusername/happy-new-year-2026](https://github.com/yourusername/happy-new-year-2026)

---

## 🎉 Happy New Year 2026!

Made with ❤️ and lots of ☕

**Star ⭐ this repo if you like it!**
# new-year-wishes
