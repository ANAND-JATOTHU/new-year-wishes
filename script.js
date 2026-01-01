// ======================================
// GLOBAL VARIABLES & INITIALIZATION
// ======================================
let scene, camera, renderer, globe, particles;
let audioContext, audioBuffer, audioSource;
let isAudioPlaying = false;
let mouseX = 0, mouseY = 0;
const trailParticles = [];
const fireworks = [];

// ======================================
// PRELOADER
// ======================================
class Preloader {
    constructor() {
        this.progress = 0;
        this.preloaderEl = document.getElementById('preloader');
        this.progressBar = document.getElementById('progressBar');
        this.progressText = document.getElementById('progressText');
        this.canvas = document.getElementById('preloaderCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];

        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    start() {
        this.animate();
        this.simulateLoading();
    }

    simulateLoading() {
        const interval = setInterval(() => {
            this.progress += Math.random() * 15;
            if (this.progress >= 100) {
                this.progress = 100;
                clearInterval(interval);
                setTimeout(() => this.explode(), 300);
            }
            this.updateProgress();
        }, 200);
    }

    updateProgress() {
        this.progressBar.style.width = this.progress + '%';
        this.progressText.textContent = Math.floor(this.progress) + '%';
    }

    explode() {
        // Create explosion particles
        const colors = ['#00ffff', '#ff00ff', '#ccff00', '#ff0080'];
        for (let i = 0; i < 150; i++) {
            this.particles.push({
                x: this.canvas.width / 2,
                y: this.canvas.height / 2,
                vx: (Math.random() - 0.5) * 15,
                vy: (Math.random() - 0.5) * 15,
                radius: Math.random() * 4 + 2,
                color: colors[Math.floor(Math.random() * colors.length)],
                alpha: 1,
                decay: Math.random() * 0.02 + 0.01
            });
        }

        setTimeout(() => {
            this.preloaderEl.classList.add('hidden');
            initializeApp();
        }, 1500);
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Update and draw particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.2; // Gravity
            p.alpha -= p.decay;

            if (p.alpha <= 0) {
                this.particles.splice(i, 1);
                continue;
            }

            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = p.color;
            this.ctx.globalAlpha = p.alpha;
            this.ctx.fill();
        }

        this.ctx.globalAlpha = 1;
        requestAnimationFrame(() => this.animate());
    }
}

// ======================================
// THREE.JS BACKGROUND
// ======================================
function initThreeJS() {
    const canvas = document.getElementById('bgCanvas');

    // Scene setup
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 30;

    renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Create particle globe
    createParticleGlobe();

    // Create floating particles
    createFloatingParticles();

    // Handle resize
    window.addEventListener('resize', onWindowResize);

    // Start animation
    animateThree();
}

function createParticleGlobe() {
    const geometry = new THREE.IcosahedronGeometry(8, 4);
    const material = new THREE.PointsMaterial({
        size: 0.1,
        transparent: true,
        opacity: 0.8,
        vertexColors: true
    });

    // Add colors to vertices
    const colors = [];
    const color1 = new THREE.Color('#00ffff');
    const color2 = new THREE.Color('#ff00ff');

    for (let i = 0; i < geometry.attributes.position.count; i++) {
        const color = color1.clone().lerp(color2, Math.random());
        colors.push(color.r, color.g, color.b);
    }

    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    globe = new THREE.Points(geometry, material);
    scene.add(globe);
}

function createFloatingParticles() {
    const geometry = new THREE.BufferGeometry();
    const particleCount = 1000;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const color1 = new THREE.Color('#00ffff');
    const color2 = new THREE.Color('#ccff00');

    for (let i = 0; i < particleCount * 3; i += 3) {
        positions[i] = (Math.random() - 0.5) * 100;
        positions[i + 1] = (Math.random() - 0.5) * 100;
        positions[i + 2] = (Math.random() - 0.5) * 100;

        const color = color1.clone().lerp(color2, Math.random());
        colors[i] = color.r;
        colors[i + 1] = color.g;
        colors[i + 2] = color.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
        size: 0.15,
        transparent: true,
        opacity: 0.6,
        vertexColors: true,
        blending: THREE.AdditiveBlending
    });

    particles = new THREE.Points(geometry, material);
    scene.add(particles);
}

function animateThree() {
    requestAnimationFrame(animateThree);

    if (globe) {
        globe.rotation.y += 0.002;
        globe.rotation.x += 0.001;

        // Mouse interaction
        const targetRotationY = (mouseX / window.innerWidth - 0.5) * 0.5;
        const targetRotationX = (mouseY / window.innerHeight - 0.5) * 0.5;
        globe.rotation.y += (targetRotationY - globe.rotation.y) * 0.05;
        globe.rotation.x += (targetRotationX - globe.rotation.x) * 0.05;
    }

    if (particles) {
        particles.rotation.y += 0.0005;
        particles.rotation.x += 0.0003;
    }

    renderer.render(scene, camera);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// ======================================
// MOUSE TRAIL
// ======================================
function initMouseTrail() {
    const canvas = document.getElementById('trailCanvas');
    const ctx = canvas.getContext('2d');

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        // Create trail particles
        const colors = ['#00ffff', '#ff00ff', '#ccff00'];
        for (let i = 0; i < 3; i++) {
            trailParticles.push({
                x: mouseX,
                y: mouseY,
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2,
                radius: Math.random() * 3 + 1,
                color: colors[Math.floor(Math.random() * colors.length)],
                alpha: 1
            });
        }
    });

    function animateTrail() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (let i = trailParticles.length - 1; i >= 0; i--) {
            const p = trailParticles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.alpha -= 0.02;

            if (p.alpha <= 0) {
                trailParticles.splice(i, 1);
                continue;
            }

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
            gradient.addColorStop(0, p.color);
            gradient.addColorStop(1, 'transparent');
            ctx.fillStyle = gradient;
            ctx.globalAlpha = p.alpha;
            ctx.fill();
        }

        ctx.globalAlpha = 1;
        requestAnimationFrame(animateTrail);
    }

    animateTrail();
}

// ======================================
// FIREWORKS SYSTEM
// ======================================
class Firework {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.particles = [];
        this.exploded = false;
        this.rocketY = window.innerHeight;
        this.rocketVy = -12;
        this.color = this.getRandomColor();

        this.createExplosion();
    }

    getRandomColor() {
        const colors = ['#00ffff', '#ff00ff', '#ccff00', '#ff0080', '#0080ff'];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    createExplosion() {
        const particleCount = 100;
        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 * i) / particleCount;
            const velocity = Math.random() * 5 + 3;
            this.particles.push({
                x: this.x,
                y: this.y,
                vx: Math.cos(angle) * velocity,
                vy: Math.sin(angle) * velocity,
                alpha: 1,
                radius: Math.random() * 3 + 1
            });
        }
    }

    update() {
        if (!this.exploded) {
            this.rocketY += this.rocketVy;
            if (this.rocketY <= this.y) {
                this.exploded = true;
            }
        } else {
            for (let p of this.particles) {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.1; // Gravity
                p.alpha -= 0.015;
            }
        }
    }

    draw(ctx) {
        if (!this.exploded) {
            // Draw rocket
            ctx.beginPath();
            ctx.arc(this.x, this.rocketY, 3, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.shadowBlur = 10;
            ctx.shadowColor = this.color;
            ctx.fill();
            ctx.shadowBlur = 0;
        } else {
            // Draw explosion particles
            for (let p of this.particles) {
                if (p.alpha > 0) {
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                    ctx.fillStyle = this.color;
                    ctx.globalAlpha = p.alpha;
                    ctx.shadowBlur = 15;
                    ctx.shadowColor = this.color;
                    ctx.fill();
                }
            }
            ctx.globalAlpha = 1;
            ctx.shadowBlur = 0;
        }
    }

    isDone() {
        return this.exploded && this.particles.every(p => p.alpha <= 0);
    }
}

function initFireworks() {
    const canvas = document.getElementById('fireworksCanvas');
    const ctx = canvas.getContext('2d');

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });

    document.addEventListener('click', (e) => {
        const targetY = e.clientY - 100;
        fireworks.push(new Firework(e.clientX, targetY));
    });

    function animateFireworks() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (let i = fireworks.length - 1; i >= 0; i--) {
            fireworks[i].update();
            fireworks[i].draw(ctx);

            if (fireworks[i].isDone()) {
                fireworks.splice(i, 1);
            }
        }

        requestAnimationFrame(animateFireworks);
    }

    animateFireworks();
}

// ======================================
// GSAP SCROLL ANIMATIONS
// ======================================
function initScrollAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    // Animate wish cards
    gsap.utils.toArray('.wish-card').forEach((card, index) => {
        gsap.from(card, {
            scrollTrigger: {
                trigger: card,
                start: 'top 80%',
                end: 'top 50%',
                scrub: 1
            },
            x: index % 2 === 0 ? -200 : 200,
            opacity: 0,
            rotation: index % 2 === 0 ? -15 : 15,
            scale: 0.8
        });
    });

    // Animate wish generator
    gsap.from('.generator-container', {
        scrollTrigger: {
            trigger: '.generator-container',
            start: 'top 80%',
            end: 'top 50%',
            scrub: 1
        },
        y: 100,
        opacity: 0,
        scale: 0.9
    });
}

// ======================================
// VANILLA TILT
// ======================================
function initTilt() {
    const cards = document.querySelectorAll('[data-tilt]');
    VanillaTilt.init(cards, {
        max: 15,
        speed: 400,
        glare: true,
        'max-glare': 0.3
    });
}

// ======================================
// WISH GENERATOR
// ======================================
function initWishGenerator() {
    const form = document.getElementById('wishForm');
    const nameInput = document.getElementById('nameInput');
    const wishDisplay = document.getElementById('wishDisplay');

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = nameInput.value.trim();

        if (name) {
            wishDisplay.innerHTML = `
                <div class="wish-output">
                    Happy New Year, ${name}! 🎆
                </div>
            `;

            // Add entrance animation
            gsap.from('.wish-output', {
                scale: 0,
                rotation: 360,
                opacity: 0,
                duration: 1,
                ease: 'back.out(1.7)'
            });

            nameInput.value = '';
        }
    });
}

// ======================================
// AUDIO CONTROLLER
// ======================================
function initAudio() {
    const audioToggle = document.getElementById('audioToggle');
    const backgroundMusic = document.getElementById('backgroundMusic');

    // Check if audio file is available
    const hasAudioFile = backgroundMusic && backgroundMusic.children.length > 0;

    if (hasAudioFile) {
        // Use real audio file
        backgroundMusic.volume = 0.3; // Set to 30% volume

        audioToggle.addEventListener('click', () => {
            if (isAudioPlaying) {
                backgroundMusic.pause();
                audioToggle.classList.add('muted');
                isAudioPlaying = false;
            } else {
                backgroundMusic.play().catch(e => console.log('Audio play failed:', e));
                audioToggle.classList.remove('muted');
                isAudioPlaying = true;
            }
        });
    } else {
        // Use Web Audio API to generate celebratory music
        audioContext = new (window.AudioContext || window.webkitAudioContext)();

        function createCelebrationMusic() {
            if (isAudioPlaying) return;

            // Create a cheerful melody
            const melody = [
                { freq: 523.25, time: 0 },    // C5
                { freq: 659.25, time: 0.5 },  // E5
                { freq: 783.99, time: 1 },    // G5
                { freq: 1046.50, time: 1.5 }, // C6
                { freq: 783.99, time: 2 },    // G5
                { freq: 659.25, time: 2.5 }   // E5
            ];

            const gainNode = audioContext.createGain();
            gainNode.gain.value = 0.15;
            gainNode.connect(audioContext.destination);

            function playSequence() {
                if (!isAudioPlaying) return;

                melody.forEach(note => {
                    setTimeout(() => {
                        if (!isAudioPlaying) return;

                        const oscillator = audioContext.createOscillator();
                        const noteGain = audioContext.createGain();

                        oscillator.type = 'sine';
                        oscillator.frequency.value = note.freq;

                        noteGain.gain.setValueAtTime(0, audioContext.currentTime);
                        noteGain.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.1);
                        noteGain.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.4);

                        oscillator.connect(noteGain);
                        noteGain.connect(gainNode);

                        oscillator.start(audioContext.currentTime);
                        oscillator.stop(audioContext.currentTime + 0.5);
                    }, note.time * 1000);
                });

                if (isAudioPlaying) {
                    setTimeout(playSequence, 3000);
                }
            }

            isAudioPlaying = true;
            playSequence();

            audioToggle.stopMusic = () => {
                isAudioPlaying = false;
            };
        }

        audioToggle.addEventListener('click', () => {
            if (isAudioPlaying) {
                audioToggle.classList.add('muted');
                if (audioToggle.stopMusic) audioToggle.stopMusic();
            } else {
                audioToggle.classList.remove('muted');
                createCelebrationMusic();
            }
        });
    }
}

// ======================================
// COUNTDOWN TIMER
// ======================================
function initCountdown() {
    const countdownContainer = document.querySelector('.countdown-container');
    const countdownTitle = document.querySelector('.countdown-title');

    function updateCountdown() {
        const now = new Date();
        const nextYear = new Date(now.getFullYear() + 1, 0, 1);
        const diff = nextYear - now;

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        // Check if less than 24 hours (New Year's Eve mode!)
        const totalHours = days * 24 + hours;
        if (totalHours < 24) {
            // Special New Year's Eve countdown mode
            countdownTitle.textContent = '🎆 NEW YEAR\'S EVE COUNTDOWN! 🎆';
            countdownContainer.style.boxShadow = '0 20px 80px rgba(255, 0, 255, 0.6)';
            countdownContainer.style.animation = 'pulse 1s ease-in-out infinite';

            // Intensify fireworks based on how close to midnight
            if (totalHours < 1) {
                // Less than 1 hour - maximum fireworks!
                if (!window.newYearIntensityInterval) {
                    window.newYearIntensityInterval = setInterval(() => {
                        const x = Math.random() * window.innerWidth;
                        const y = Math.random() * (window.innerHeight * 0.5);
                        fireworks.push(new Firework(x, y));
                    }, 500); // Every 0.5 seconds
                }
            } else if (totalHours < 6) {
                // Less than 6 hours - increased fireworks
                if (!window.newYearIntensityInterval) {
                    window.newYearIntensityInterval = setInterval(() => {
                        const x = Math.random() * window.innerWidth;
                        const y = Math.random() * (window.innerHeight * 0.5);
                        fireworks.push(new Firework(x, y));
                    }, 1500); // Every 1.5 seconds
                }
            }

            // Check if it's midnight!
            if (hours === 0 && minutes === 0 && seconds === 0) {
                celebrateNewYear();
            }
        } else {
            countdownTitle.textContent = 'Next New Year In';
            countdownContainer.style.boxShadow = '0 20px 60px rgba(0, 255, 255, 0.3)';
            countdownContainer.style.animation = '';

            // Clear any intensity intervals
            if (window.newYearIntensityInterval) {
                clearInterval(window.newYearIntensityInterval);
                window.newYearIntensityInterval = null;
            }
        }

        document.getElementById('days').textContent = String(days).padStart(3, '0');
        document.getElementById('hours').textContent = String(hours).padStart(2, '0');
        document.getElementById('minutes').textContent = String(minutes).padStart(2, '0');
        document.getElementById('seconds').textContent = String(seconds).padStart(2, '0');
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);
}

// New Year Celebration
function celebrateNewYear() {
    // Massive firework display at midnight!
    let count = 0;
    const celebrationInterval = setInterval(() => {
        for (let i = 0; i < 5; i++) {
            const x = Math.random() * window.innerWidth;
            const y = Math.random() * (window.innerHeight * 0.6);
            fireworks.push(new Firework(x, y));
        }
        count++;
        if (count > 20) { // 20 waves of 5 fireworks
            clearInterval(celebrationInterval);
        }
    }, 200);
}

// ======================================
// RANDOM WISHES API
// ======================================
const newYearWishes = [
    "May 2026 bring you endless joy, success, and prosperity!",
    "Wishing you a year filled with new adventures and beautiful memories!",
    "May this new year open doors to new opportunities and blessings!",
    "Here's to a year of dreams fulfilled and goals achieved!",
    "May 2026 be your best year yet, filled with love and laughter!",
    "Wishing you strength, courage, and determination for the year ahead!",
    "May every day of 2026 bring you closer to your dreams!",
    "Here's to new beginnings, fresh starts, and endless possibilities!",
    "May 2026 be filled with moments that take your breath away!",
    "Wishing you health, happiness, and success in the new year!",
    "May this year bring you peace, love, and everything you've been hoping for!",
    "Cheers to 365 new chances to make amazing memories!",
    "May 2026 be the year all your wishes come true!",
    "Wishing you a year of growth, discovery, and incredible experiences!",
    "May the new year bring you closer to everything your heart desires!",
    "Here's to turning dreams into plans and plans into reality!",
    "May 2026 surprise you with unexpected joys and beautiful moments!",
    "Wishing you courage to chase your dreams and strength to achieve them!",
    "May this year be filled with amazing opportunities and wonderful adventures!",
    "Here's to making 2026 the most memorable year of your life!"
];

function getRandomWish() {
    return newYearWishes[Math.floor(Math.random() * newYearWishes.length)];
}

async function fetchInspirationalQuote() {
    try {
        const response = await fetch('https://api.quotable.io/quotes/random?tags=inspirational|motivational&maxLength=150');
        const data = await response.json();
        if (data && data[0] && data[0].content) {
            return `"${data[0].content}" - ${data[0].author}`;
        }
    } catch (error) {
        console.log('Using fallback wishes');
    }
    return getRandomWish();
}

function initRandomWishes() {
    const wishTextEl = document.getElementById('randomWishText');
    const refreshBtn = document.getElementById('refreshWish');

    async function loadRandomWish() {
        wishTextEl.textContent = 'Loading...';
        // Randomly choose between New Year wishes and inspirational quotes
        const useQuoteAPI = Math.random() > 0.5;

        if (useQuoteAPI) {
            const wish = await fetchInspirationalQuote();
            wishTextEl.textContent = wish;
        } else {
            wishTextEl.textContent = getRandomWish();
        }

        // Animate the text
        gsap.from(wishTextEl, {
            opacity: 0,
            y: 20,
            duration: 0.5,
            ease: 'back.out(1.7)'
        });
    }

    loadRandomWish();
    refreshBtn.addEventListener('click', loadRandomWish);

    // Auto-refresh wishes every 15 seconds
    setInterval(loadRandomWish, 15000);
}

// ======================================
// AUTOMATIC BACKGROUND FIREWORKS
// ======================================
function initAutoFireworks() {
    function launchRandomFirework() {
        // Random position in the upper half of screen
        const x = Math.random() * window.innerWidth;
        const y = Math.random() * (window.innerHeight * 0.4) + 100;
        fireworks.push(new Firework(x, y));
    }

    // Launch a firework every 3-5 seconds
    function scheduleNextFirework() {
        const delay = Math.random() * 2000 + 3000; // 3-5 seconds
        setTimeout(() => {
            launchRandomFirework();
            scheduleNextFirework();
        }, delay);
    }

    // Start after a small delay
    setTimeout(() => {
        scheduleNextFirework();
    }, 2000);
}

// ======================================
// DYNAMIC WISH CARDS
// ======================================
const wishCardMessages = {
    beginnings: [
        { title: "New Beginnings", text: "Embrace fresh opportunities and endless possibilities" },
        { title: "Fresh Start", text: "Every sunrise brings a chance to reinvent yourself" },
        { title: "New Chapters", text: "Turn the page and write your greatest story yet" },
        { title: "Clean Slate", text: "Leave the past behind and step into your future" },
        { title: "Renewal", text: "Refresh your spirit and awaken your potential" },
        { title: "Rebirth", text: "Rise from the ashes stronger than ever before" },
        { title: "New Horizons", text: "Discover paths you never knew existed" },
        { title: "Phoenix Rising", text: "Transform challenges into triumphs this year" },
        { title: "Fresh Perspective", text: "See the world through eyes of wonder and hope" },
        { title: "Grand Opening", text: "Unlock doors to infinite opportunities ahead" }
    ],
    adventures: [
        { title: "New Adventures", text: "Explore uncharted territories and create memories" },
        { title: "Bold Journeys", text: "Step outside your comfort zone and discover magic" },
        { title: "Epic Quests", text: "Chase experiences that set your soul on fire" },
        { title: "Exploration", text: "Wander fearlessly into the unknown" },
        { title: "Discovery", text: "Find treasures in unexpected places this year" },
        { title: "Wild Expeditions", text: "Venture beyond the ordinary into the extraordinary" },
        { title: "Thrilling Voyages", text: "Navigate uncharted waters with courage and joy" },
        { title: "Daring Escapades", text: "Break free from routine and embrace spontaneity" },
        { title: "Bold Explorations", text: "Seek adventure in every corner of life" },
        { title: "Epic Journeys", text: "Create stories worth telling for a lifetime" }
    ],
    dreams: [
        { title: "New Dreams", text: "Manifest your vision and achieve the extraordinary" },
        { title: "Aspirations", text: "Reach for stars you never thought possible" },
        { title: "Ambitions", text: "Turn your wildest dreams into reality" },
        { title: "Goals", text: "Set your sights high and soar beyond limits" },
        { title: "Vision", text: "See the future you want and make it happen" },
        { title: "Possibilities", text: "Transform imagination into tangible achievements" },
        { title: "Destinations", text: "Chart your course to unprecedented success" },
        { title: "Breakthroughs", text: "Shatter ceilings and redefine what's possible" },
        { title: "Triumphs", text: "Celebrate victories both big and small" },
        { title: "Milestones", text: "Mark your journey with moments of greatness" }
    ]
};

function initDynamicWishCards() {
    const cards = document.querySelectorAll('.wish-card');

    function rotateCardMessages() {
        cards.forEach((card, index) => {
            const cardTitle = card.querySelector('.card-title');
            const cardText = card.querySelector('.card-text');

            let messageSet;
            if (index === 0) messageSet = wishCardMessages.beginnings;
            else if (index === 1) messageSet = wishCardMessages.adventures;
            else messageSet = wishCardMessages.dreams;

            const randomMessage = messageSet[Math.floor(Math.random() * messageSet.length)];

            gsap.to([cardTitle, cardText], {
                opacity: 0,
                y: -20,
                duration: 0.3,
                onComplete: () => {
                    cardTitle.textContent = randomMessage.title;
                    cardText.textContent = randomMessage.text;
                    gsap.to([cardTitle, cardText], {
                        opacity: 1,
                        y: 0,
                        duration: 0.5,
                        ease: 'back.out(1.7)'
                    });
                }
            });
        });
    }

    setInterval(rotateCardMessages, 8000);
}

// ======================================
// RESOLUTION GENERATOR
// ======================================
function initResolutionGenerator() {
    const form = document.getElementById('resolutionForm');
    const resolutionInput = document.getElementById('resolutionInput');
    const motivationDisplay = document.getElementById('motivationDisplay');

    const motivationalTemplates = [
        {
            keywords: ['fit', 'gym', 'exercise', 'workout', 'health', 'weight', 'run', 'train'],
            responses: [
                "💪 Your fitness journey starts with a single step! <strong>Consistency beats perfection</strong> every time. You've got this!",
                "🏋️ Every champion was once a beginner! <strong>Start small, dream big</strong>, and watch yourself grow stronger!",
                "🔥 Your body is capable of amazing things! <strong>Embrace the journey</strong> and celebrate every victory!"
            ]
        },
        {
            keywords: ['learn', 'study', 'skill', 'course', 'read', 'book'],
            responses: [
                "📚 Knowledge is power! <strong>Stay curious, stay hungry</strong>, and the world will open up to you!",
                "🎓 Investing in yourself is the best investment! <strong>Dedicate time daily</strong> to learning!",
                "💡 Learning opens infinite doors! <strong>Embrace the struggle</strong>—that's where growth happens!"
            ]
        },
        {
            keywords: ['save', 'money', 'financial', 'budget', 'invest', 'debt'],
            responses: [
                "💰 Financial freedom starts today! <strong>Track every dollar, save intentionally</strong>. You've got this!",
                "📊 Money goals require patience! <strong>Small savings compound into big wins</strong>. Stay focused!",
                "💵 Take control of your finances! <strong>Budget wisely, invest consistently</strong>. Build wealth brick by brick!"
            ]
        },
        {
            keywords: ['career', 'job', 'promotion', 'business', 'work'],
            responses: [
                "🚀 Career success is within reach! <strong>Network boldly, deliver excellence</strong>. Opportunities will find you!",
                "💼 Great careers are built on effort! <strong>Set clear goals, exceed expectations</strong>. You're destined for more!",
                "⭐ Growth requires courage! <strong>Take risks, learn from failures</strong>. Your breakthrough is coming!"
            ]
        },
        {
            keywords: ['happy', 'happiness', 'joy', 'positive', 'mental', 'peace'],
            responses: [
                "😊 Mental wellness is everything! <strong>Practice gratitude daily</strong>. Your peace of mind is priceless!",
                "🌟 Happiness is a practice! <strong>Choose joy, nurture your mind</strong>. You deserve it!",
                "✨ Your mental health matters! <strong>Set boundaries, practice self-care</strong>. Create a beautiful life!"
            ]
        }
    ];

    function generateMotivation(resolution) {
        const lower = resolution.toLowerCase();
        for (const template of motivationalTemplates) {
            if (template.keywords.some(kw => lower.includes(kw))) {
                return template.responses[Math.floor(Math.random() * template.responses.length)];
            }
        }
        const generic = [
            "🌟 Powerful intention! <strong>Break it into small steps, stay committed</strong>. You'll make it happen!",
            "💫 Inspiring goal! <strong>Work hard, stay focused</strong>. Every effort brings you closer!",
            "⚡ You have what it takes! <strong>Stay consistent, believe in yourself</strong>. You're capable of greatness!"
        ];
        return generic[Math.floor(Math.random() * generic.length)];
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const resolution = resolutionInput.value.trim();
        if (resolution) {
            motivationDisplay.innerHTML = `<div class="motivation-message">${generateMotivation(resolution)}</div>`;
            motivationDisplay.scrollIntoView({ behavior: 'smooth', block: 'center' });
            resolutionInput.value = '';
        }
    });
}

// ======================================
// MAIN INITIALIZATION
// ======================================
function initializeApp() {
    initThreeJS();
    initMouseTrail();
    initFireworks();
    initAutoFireworks();
    initCountdown();
    initRandomWishes();
    initDynamicWishCards();
    initScrollAnimations();
    initTilt();
    initResolutionGenerator();
    initWishGenerator();
    initAudio();

    console.log('🎆 Happy New Year 2026 - Website Initialized! 🎆');
}

// Start preloader when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const preloader = new Preloader();
    preloader.start();
});
