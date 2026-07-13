/**
 * =====================================================
 * LOVE STORY WEBSITE - COMPLETE JAVASCRIPT
 * Pure Vanilla JavaScript (ES6+) - No frameworks
 * =====================================================
 */

// ============================================
// CONFIGURATION - EDIT SESUAI KISAH KALIAN
// ============================================
const CONFIG = {
    // TANGGAL PERTAMA KALIAN BERTEMU
    startDate: '2020-01-01T00:00:00',

    // TANGGAL HARI SPESIAL (WEDDING, ANNIVERSARY, DLL)
    targetDate: '2026-12-25T00:00:00',
    eventName: 'Our Wedding Day',

    // SURAT CINTA - GANTI DENGAN PESANMU
    letterText: `My Dearest Love,

From the moment our eyes first met, I knew my life would never be the same. You walked into my world and painted it with colors I never knew existed.

Every sunrise since has been brighter, every sunset more beautiful, and every moment in between infinitely more precious because you are here with me.

I cherish every laugh we've shared, every tear we've wiped away, every adventure we've embarked upon, and every quiet moment we've spent simply being together.

You are my best friend, my partner, my home, and my forever.

Thank you for choosing me, for loving me, and for making every single day feel like a beautiful dream I never want to wake up from.

I love you more than words could ever express, more than the stars could ever count, and more than time could ever measure.

Forever and always,`,

    // Settings
    fps: 60,
    particleCount: 60,
    trailLength: 8,
    sparkleInterval: 30,
};

// ============================================
// STATE MANAGEMENT
// ============================================
const State = {
    mouse: { x: window.innerWidth / 2, y: window.innerHeight / 2 },
    isPlaying: false,
    audioContext: null,
    analyser: null,
    audioSource: null,
    currentLightboxIndex: 0,
    letterOpened: false,
    bookPage: 0,
    bookTotalPages: 5,
    scrollY: 0,
    isMobile: window.innerWidth < 768,
    prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
};

// ============================================
// DOM CACHE
// ============================================
const DOM = {};

function cacheDOM() {
    const ids = [
        'cursor-orb', 'cursor-trail', 'cursor-sparkles',
        'main-nav', 'nav-toggle', 'nav-links',
        'bg-canvas', 'mouse-spotlight',
        'counter-days', 'counter-hours', 'counter-minutes', 'counter-seconds',
        'start-date', 'timeline-line',
        'lightbox', 'lightbox-image', 'lightbox-caption',
        'lightbox-close', 'lightbox-prev', 'lightbox-next',
        'envelope', 'envelope-flap', 'wax-seal', 'letter-paper',
        'letter-date', 'typewriter-text', 'letter-hint',
        'book-3d', 'book-cover', 'book-pages',
        'book-prev', 'book-next', 'book-page-num', 'book-controls',
        'film-strip-track',
        'flip-days', 'flip-hours', 'flip-minutes', 'flip-seconds',
        'event-name', 'event-date',
        'quote-text', 'quote-author',
        'footer-year',
        'music-player', 'player-toggle', 'player-panel',
        'audio-player', 'btn-play', 'progress-bar', 'progress-fill',
        'progress-time', 'volume-slider', 'visualizer-canvas',
        'toast', 'toast-message',
        'scroll-indicator'
    ];
    ids.forEach(id => { DOM[id] = document.getElementById(id); });
}

// ============================================
// UTILITY FUNCTIONS
// ============================================
const debounce = (fn, delay) => {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn.apply(null, args), delay);
    };
};

const throttle = (fn, limit) => {
    let inThrottle;
    return (...args) => {
        if (!inThrottle) {
            fn.apply(null, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
};

// ============================================
// CUSTOM CURSOR SYSTEM
// ============================================
class CustomCursor {
    constructor() {
        this.orb = DOM['cursor-orb'];
        this.trail = DOM['cursor-trail'];
        this.sparkles = DOM['cursor-sparkles'];
        this.trailPositions = [];
        this.lastSparkle = 0;
        this.rafId = null;

        if (State.isMobile || State.prefersReducedMotion) {
            this.disable();
            return;
        }

        if (!this.orb) {
            this.createFallbackCursor();
            return;
        }

        this.init();
    }

    createFallbackCursor() {
        const orb = document.createElement('div');
        orb.id = 'cursor-orb';
        orb.className = 'cursor-orb';
        document.body.appendChild(orb);
        this.orb = orb;

        const trail = document.createElement('div');
        trail.id = 'cursor-trail';
        trail.className = 'cursor-trail';
        document.body.appendChild(trail);
        this.trail = trail;

        const sparkles = document.createElement('div');
        sparkles.id = 'cursor-sparkles';
        sparkles.className = 'cursor-sparkles';
        document.body.appendChild(sparkles);
        this.sparkles = sparkles;

        DOM['cursor-orb'] = this.orb;
        DOM['cursor-trail'] = this.trail;
        DOM['cursor-sparkles'] = this.sparkles;

        this.init();
    }

    disable() {
        [this.orb, this.trail, this.sparkles].forEach(el => {
            if (el) {
                el.style.display = 'none';
            }
        });
        document.body.style.cursor = 'auto';
    }

    init() {
        document.addEventListener('mousemove', this.onMouseMove.bind(this), { passive: true });

        document.addEventListener('mouseenter', () => {
            if (this.orb) {
                this.orb.style.opacity = '1';
                this.orb.style.display = 'block';
            }
        });

        document.addEventListener('mouseleave', () => {
            if (this.orb) {
                this.orb.style.opacity = '0';
            }
        });

        const interactives = document.querySelectorAll(
            'a, button, .polaroid-frame, .envelope, .wax-seal, .book-btn, ' +
            '.player-toggle, .lightbox-close, .lightbox-prev, .lightbox-next, ' +
            '.volume-slider, .book-cover, .progress-bar, .btn-magnetic, .nav-link'
        );

        interactives.forEach(el => {
            el.addEventListener('mouseenter', () => {
                if (this.orb) this.orb.classList.add('hover-expand');
            });
            el.addEventListener('mouseleave', () => {
                if (this.orb) this.orb.classList.remove('hover-expand');
            });
        });

        this.animate();
    }

    onMouseMove(e) {
        State.mouse.x = e.clientX;
        State.mouse.y = e.clientY;

        if (this.orb && !this.orb.style.left) {
            this.orb.style.left = e.clientX + 'px';
            this.orb.style.top = e.clientY + 'px';
            this.orb.style.opacity = '1';
        }
    }

    animate() {
        if (!this.orb) {
            this.rafId = requestAnimationFrame(this.animate.bind(this));
            return;
        }

        if (this.orb.style.display === 'none') {
            this.orb.style.display = 'block';
        }

        const currentLeft = parseFloat(this.orb.style.left) || State.mouse.x;
        const currentTop = parseFloat(this.orb.style.top) || State.mouse.y;
        const lerp = 0.2;
        const newLeft = currentLeft + (State.mouse.x - currentLeft) * lerp;
        const newTop = currentTop + (State.mouse.y - currentTop) * lerp;

        this.orb.style.left = newLeft + 'px';
        this.orb.style.top = newTop + 'px';

        this.trailPositions.push({ x: State.mouse.x, y: State.mouse.y });
        if (this.trailPositions.length > CONFIG.trailLength) {
            this.trailPositions.shift();
        }

        if (this.trail && this.trailPositions.length > 0) {
            const pos = this.trailPositions[Math.floor(this.trailPositions.length / 2)];
            if (pos) {
                this.trail.style.left = pos.x + 'px';
                this.trail.style.top = pos.y + 'px';
                this.trail.style.opacity = Math.min(1, this.trailPositions.length / CONFIG.trailLength);
            }
        }

        const now = Date.now();
        if (now - this.lastSparkle > CONFIG.sparkleInterval) {
            this.createSparkle(State.mouse.x, State.mouse.y);
            this.lastSparkle = now;
        }

        if (DOM['mouse-spotlight']) {
            DOM['mouse-spotlight'].style.left = State.mouse.x + 'px';
            DOM['mouse-spotlight'].style.top = State.mouse.y + 'px';
        }

        this.rafId = requestAnimationFrame(this.animate.bind(this));
    }

    createSparkle(x, y) {
        if (!this.sparkles) return;

        const sparkle = document.createElement('div');
        sparkle.className = 'sparkle-particle';
        const angle = Math.random() * Math.PI * 2;
        const distance = 15 + Math.random() * 40;
        sparkle.style.setProperty('--tx', Math.cos(angle) * distance + 'px');
        sparkle.style.setProperty('--ty', Math.sin(angle) * distance + 'px');
        sparkle.style.left = (x + (Math.random() - 0.5) * 10) + 'px';
        sparkle.style.top = (y + (Math.random() - 0.5) * 10) + 'px';

        const size = 2 + Math.random() * 5;
        sparkle.style.width = size + 'px';
        sparkle.style.height = size + 'px';

        const colors = ['#B76E79', '#FFB6C1', '#FF69B4', '#9B59B6', '#E8C4C4', '#FFD700', '#FF1493'];
        sparkle.style.background = colors[Math.floor(Math.random() * colors.length)];
        sparkle.style.boxShadow = `0 0 10px ${sparkle.style.background}`;

        this.sparkles.appendChild(sparkle);
        setTimeout(() => {
            if (sparkle.parentNode) sparkle.remove();
        }, 800);
    }

    destroy() {
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
    }
}

// ============================================
// CANVAS PARTICLE SYSTEM
// ============================================
class ParticleSystem {
    constructor() {
        this.canvas = DOM['bg-canvas'];
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.resize();
        this.initParticles();
        this.animate();

        window.addEventListener('resize', debounce(() => this.resize(), 200));
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    initParticles() {
        const types = ['petal', 'heart', 'star', 'firefly', 'bubble'];
        for (let i = 0; i < CONFIG.particleCount; i++) {
            this.particles.push(this.createParticle(types[i % types.length]));
        }
    }

    createParticle(type) {
        const w = this.canvas.width;
        const h = this.canvas.height;
        return {
            type,
            x: Math.random() * w,
            y: Math.random() * h,
            size: type === 'star' ? 1 + Math.random() * 2 : 3 + Math.random() * 8,
            speedX: (Math.random() - 0.5) * (type === 'firefly' ? 2 : 0.5),
            speedY: type === 'petal' ? 0.3 + Math.random() * 0.5 : (Math.random() - 0.5) * 0.5,
            opacity: 0.3 + Math.random() * 0.5,
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.02,
            color: this.getColor(type),
            wobble: Math.random() * Math.PI * 2,
            wobbleSpeed: 0.01 + Math.random() * 0.02,
            blink: type === 'star' ? Math.random() * Math.PI : 0,
        };
    }

    getColor(type) {
        const palettes = {
            petal: ['#FFB6C1', '#FF69B4', '#E8C4C4', '#F4A460', '#DDA0DD', '#FFC0CB'],
            heart: ['#FF69B4', '#FF1493', '#FFB6C1', '#DB7093', '#FF6B9D'],
            star: ['#FFFFFF', '#FFFACD', '#FFE4B5', '#FFD700', '#FFF8DC'],
            firefly: ['#ADFF2F', '#7FFF00', '#98FB98', '#F0E68C', '#FFFF00'],
            bubble: ['rgba(255,182,193,0.3)', 'rgba(155,89,182,0.3)', 'rgba(183,110,121,0.3)', 'rgba(255,105,180,0.2)'],
        };
        const p = palettes[type] || palettes.petal;
        return p[Math.floor(Math.random() * p.length)];
    }

    drawParticle(p) {
        this.ctx.save();
        this.ctx.globalAlpha = p.type === 'star' ? p.opacity * (0.5 + 0.5 * Math.sin(p.blink)) : p.opacity;
        this.ctx.translate(p.x, p.y);
        this.ctx.rotate(p.rotation);

        switch (p.type) {
            case 'petal':
                this.ctx.fillStyle = p.color;
                this.ctx.beginPath();
                this.ctx.ellipse(0, 0, p.size, p.size * 0.6, 0, 0, Math.PI * 2);
                this.ctx.fill();
                break;
            case 'heart':
                this.ctx.fillStyle = p.color;
                this.ctx.font = `${p.size * 3}px serif`;
                this.ctx.textAlign = 'center';
                this.ctx.textBaseline = 'middle';
                this.ctx.fillText('\u2764', 0, 0);
                break;
            case 'star':
                this.ctx.fillStyle = p.color;
                this.ctx.beginPath();
                for (let i = 0; i < 5; i++) {
                    const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
                    const r = i % 2 === 0 ? p.size : p.size * 0.4;
                    const sx = Math.cos(angle) * r;
                    const sy = Math.sin(angle) * r;
                    if (i === 0) this.ctx.moveTo(sx, sy);
                    else this.ctx.lineTo(sx, sy);
                }
                this.ctx.closePath();
                this.ctx.fill();
                break;
            case 'firefly':
                this.ctx.fillStyle = p.color;
                this.ctx.shadowColor = p.color;
                this.ctx.shadowBlur = 15;
                this.ctx.beginPath();
                this.ctx.arc(0, 0, p.size, 0, Math.PI * 2);
                this.ctx.fill();
                this.ctx.shadowBlur = 0;
                break;
            case 'bubble':
                this.ctx.strokeStyle = p.color;
                this.ctx.lineWidth = 1;
                this.ctx.beginPath();
                this.ctx.arc(0, 0, p.size, 0, Math.PI * 2);
                this.ctx.stroke();
                this.ctx.fillStyle = p.color.replace(/[0-9.]+\)/, '0.1)');
                this.ctx.fill();
                this.ctx.fillStyle = 'rgba(255,255,255,0.3)';
                this.ctx.beginPath();
                this.ctx.arc(-p.size * 0.3, -p.size * 0.3, p.size * 0.2, 0, Math.PI * 2);
                this.ctx.fill();
                break;
        }
        this.ctx.restore();
    }

    updateParticle(p) {
        p.wobble += p.wobbleSpeed;
        p.x += p.speedX + Math.sin(p.wobble) * 0.5;
        p.y += p.speedY;
        p.rotation += p.rotationSpeed;
        p.blink += 0.05;

        const margin = 50;
        if (p.x < -margin) p.x = this.canvas.width + margin;
        if (p.x > this.canvas.width + margin) p.x = -margin;
        if (p.y < -margin) p.y = this.canvas.height + margin;
        if (p.y > this.canvas.height + margin) p.y = -margin;

        const dx = p.x - State.mouse.x;
        const dy = p.y - State.mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 100 && p.type !== 'star') {
            const force = (100 - dist) / 100 * 0.5;
            p.x += (dx / dist) * force;
            p.y += (dy / dist) * force;
        }
    }

    animate() {
        if (!this.ctx) return;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.particles.forEach(p => {
            this.updateParticle(p);
            this.drawParticle(p);
        });

        if (Math.random() < 0.003) {
            this.drawShootingStar();
        }

        requestAnimationFrame(this.animate.bind(this));
    }

    drawShootingStar() {
        const startX = Math.random() * this.canvas.width;
        const startY = Math.random() * this.canvas.height * 0.4;
        const length = 80 + Math.random() * 120;
        const angle = Math.PI / 4 + (Math.random() - 0.5) * 0.3;
        const endX = startX - Math.cos(angle) * length;
        const endY = startY + Math.sin(angle) * length;

        this.ctx.save();
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
        this.ctx.lineWidth = 2;
        this.ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
        this.ctx.shadowBlur = 15;
        this.ctx.beginPath();
        this.ctx.moveTo(startX, startY);
        this.ctx.lineTo(endX, endY);
        this.ctx.stroke();

        this.ctx.fillStyle = 'rgba(255, 255, 255, 1)';
        this.ctx.shadowBlur = 20;
        this.ctx.beginPath();
        this.ctx.arc(startX, startY, 3, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.restore();
    }
}

// ============================================
// SCROLL REVEAL SYSTEM
// ============================================
class ScrollReveal {
    constructor() {
        this.observer = new IntersectionObserver(
            this.onIntersect.bind(this), {
                threshold: 0.15,
                rootMargin: '0px 0px -50px 0px'
            }
        );
        this.init();
    }

    init() {
        document.querySelectorAll('[data-reveal]').forEach(el => {
            this.observer.observe(el);
        });
    }

    onIntersect(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const delay = parseInt(el.dataset.delay) || 0;
                setTimeout(() => el.classList.add('revealed'), delay);
                this.observer.unobserve(el);
            }
        });
    }
}

// ============================================
// NAVIGATION SYSTEM
// ============================================
class Navigation {
    constructor() {
        this.nav = DOM['main-nav'];
        this.toggle = DOM['nav-toggle'];
        this.links = document.querySelectorAll('.nav-link');
        this.linksContainer = DOM['nav-links'];
        this.init();
    }

    init() {
        window.addEventListener('scroll', throttle(() => {
            if (window.scrollY > 50) {
                this.nav?.classList.add('scrolled');
            } else {
                this.nav?.classList.remove('scrolled');
            }
            this.updateActiveLink();
        }, 50), { passive: true });

        this.toggle?.addEventListener('click', () => {
            const isExpanded = this.toggle.getAttribute('aria-expanded') === 'true';
            this.toggle.setAttribute('aria-expanded', !isExpanded);
            this.toggle.classList.toggle('active');
            this.linksContainer?.classList.toggle('active');
        });

        this.links.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(link.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
                this.toggle?.classList.remove('active');
                this.linksContainer?.classList.remove('active');
                this.toggle?.setAttribute('aria-expanded', 'false');
            });
        });
    }

    updateActiveLink() {
        const sections = document.querySelectorAll('section[id]');
        const scrollPos = window.scrollY + 200;

        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');

            if (scrollPos >= top && scrollPos < top + height) {
                this.links.forEach(link => {
                    link.classList.toggle('active', link.dataset.section === id);
                });
            }
        });
    }
}

// ============================================
// LOVE COUNTER (REALTIME)
// ============================================
class LoveCounter {
    constructor() {
        this.daysEl = DOM['counter-days'];
        this.hoursEl = DOM['counter-hours'];
        this.minutesEl = DOM['counter-minutes'];
        this.secondsEl = DOM['counter-seconds'];
        this.startDateEl = DOM['start-date'];
        this.startDate = new Date(CONFIG.startDate);
        this.init();
    }

    init() {
        if (this.startDateEl) {
            this.startDateEl.textContent = this.startDate.toLocaleDateString('en-US', {
                year: 'numeric', month: 'long', day: 'numeric'
            });
        }
        this.update();
        setInterval(() => this.update(), 1000);
    }

    update() {
        const now = new Date();
        const diff = now - this.startDate;

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        if (this.daysEl) this.daysEl.textContent = days.toLocaleString();
        if (this.hoursEl) this.hoursEl.textContent = hours.toString().padStart(2, '0');
        if (this.minutesEl) this.minutesEl.textContent = minutes.toString().padStart(2, '0');
        if (this.secondsEl) this.secondsEl.textContent = seconds.toString().padStart(2, '0');
    }
}

// ============================================
// TIMELINE ANIMATION
// ============================================
class Timeline {
    constructor() {
        this.line = DOM['timeline-line'];
        this.init();
    }

    init() {
        const container = document.querySelector('.timeline-container');
        if (!container) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.line?.classList.add('animated');
                }
            });
        }, { threshold: 0.2 });

        observer.observe(container);
    }
}

// ============================================
// GALLERY & LIGHTBOX
// ============================================
class Gallery {
    constructor() {
        this.lightbox = DOM['lightbox'];
        this.lightboxImg = DOM['lightbox-image'];
        this.lightboxCaption = DOM['lightbox-caption'];
        this.items = document.querySelectorAll('.gallery-item');
        this.currentIndex = 0;
        this.init();
    }

    init() {
        this.items.forEach((item, index) => {
            item.addEventListener('click', () => this.open(index));
            item.setAttribute('tabindex', '0');
            item.setAttribute('role', 'button');
            item.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.open(index);
                }
            });
        });

        DOM['lightbox-close']?.addEventListener('click', () => this.close());
        DOM['lightbox-prev']?.addEventListener('click', () => this.prev());
        DOM['lightbox-next']?.addEventListener('click', () => this.next());

        this.lightbox?.addEventListener('click', (e) => {
            if (e.target === this.lightbox || e.target.classList.contains('lightbox-backdrop')) {
                this.close();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (!this.lightbox?.classList.contains('active')) return;
            if (e.key === 'Escape') this.close();
            if (e.key === 'ArrowLeft') this.prev();
            if (e.key === 'ArrowRight') this.next();
        });
    }

    open(index) {
        this.currentIndex = index;
        this.updateImage();
        this.lightbox?.classList.add('active');
        this.lightbox?.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        DOM['lightbox-close']?.focus();
    }

    close() {
        this.lightbox?.classList.remove('active');
        this.lightbox?.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    prev() {
        this.currentIndex = (this.currentIndex - 1 + this.items.length) % this.items.length;
        this.updateImage();
    }

    next() {
        this.currentIndex = (this.currentIndex + 1) % this.items.length;
        this.updateImage();
    }

    updateImage() {
        const item = this.items[this.currentIndex];
        if (!item) return;
        const img = item.querySelector('img');
        const caption = item.querySelector('.caption-text');
        if (this.lightboxImg) {
            this.lightboxImg.src = img?.src || '';
            this.lightboxImg.alt = img?.alt || '';
        }
        if (this.lightboxCaption) {
            this.lightboxCaption.textContent = caption?.textContent || '';
        }
    }
}

// ============================================
// LOVE LETTER (ENVELOPE + TYPEWRITER)
// ============================================
class LoveLetter {
    constructor() {
        this.envelope = DOM['envelope'];
        this.waxSeal = DOM['wax-seal'];
        this.letterPaper = DOM['letter-paper'];
        this.typewriterText = DOM['typewriter-text'];
        this.letterDate = DOM['letter-date'];
        this.hint = DOM['letter-hint'];
        this.isOpen = false;
        this.typing = false;
        this.init();
    }

    init() {
        if (this.letterDate) {
            this.letterDate.textContent = new Date().toLocaleDateString('en-US', {
                year: 'numeric', month: 'long', day: 'numeric'
            });
        }

        const openHandler = (e) => {
            e.stopPropagation();
            this.open();
        };

        this.waxSeal?.addEventListener('click', openHandler);
        this.envelope?.addEventListener('click', () => {
            if (!this.isOpen) this.open();
        });
        this.envelope?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.open();
            }
        });

        let alreadyOpened = false;
        try {
            alreadyOpened = localStorage.getItem('letterOpened') === 'true';
        } catch (err) {
            // localStorage bisa gagal di mode private/incognito tertentu, abaikan saja
        }

        if (alreadyOpened) {
            this.envelope?.classList.add('opened');
            this.isOpen = true;
            if (this.typewriterText) {
                this.typewriterText.textContent = CONFIG.letterText;
                this.typewriterText.classList.remove('typing');
            }
            if (this.hint) this.hint.style.display = 'none';
        }
    }

    open() {
        if (this.isOpen) return;
        this.isOpen = true;
        this.envelope?.classList.add('opened');
        try {
            localStorage.setItem('letterOpened', 'true');
        } catch (err) {
            // abaikan jika storage tidak tersedia
        }

        if (this.hint) {
            this.hint.style.opacity = '0';
            setTimeout(() => { this.hint.style.display = 'none'; }, 400);
        }

        setTimeout(() => this.typewrite(), 800);
    }

    typewrite() {
        if (this.typing || !this.typewriterText) return;
        this.typing = true;
        this.typewriterText.classList.add('typing');
        this.typewriterText.textContent = '';

        const text = CONFIG.letterText;
        let i = 0;

        const type = () => {
            if (i < text.length) {
                this.typewriterText.textContent += text.charAt(i);
                i++;
                setTimeout(type, 25 + Math.random() * 35);
            } else {
                this.typing = false;
                this.typewriterText.classList.remove('typing');
            }
        };

        type();
    }
}

// ============================================
// MEMORY BOOK (3D FLIP PAGES)
// ============================================
class MemoryBook {
    constructor() {
        this.book = DOM['book-3d'];
        this.cover = DOM['book-cover'];
        this.pages = DOM['book-pages'];
        this.prevBtn = DOM['book-prev'];
        this.nextBtn = DOM['book-next'];
        this.pageNum = DOM['book-page-num'];
        this.controls = DOM['book-controls'];
        this.currentPage = 0;
        this.totalPages = 5;
        this.isOpen = false;
        this.init();
    }

    init() {
        this.cover?.addEventListener('click', () => this.open());
        this.cover?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.open();
            }
        });

        this.prevBtn?.addEventListener('click', () => this.prev());
        this.nextBtn?.addEventListener('click', () => this.next());

        this.showPage(0);
    }

    open() {
        if (this.isOpen) return;
        this.isOpen = true;

        if (this.cover) this.cover.style.display = 'none';
        if (this.pages) this.pages.classList.add('active');
        if (this.controls) this.controls.style.display = 'flex';

        this.showPage(0);
    }

    showPage(index) {
        const pageElements = document.querySelectorAll('.book-page');
        pageElements.forEach((page, i) => {
            page.classList.toggle('active', i === index);
        });
        this.currentPage = index;
        this.updatePageNum();
        this.updateButtons();
    }

    prev() {
        if (this.currentPage > 0) {
            this.showPage(this.currentPage - 1);
        }
    }

    next() {
        if (this.currentPage < this.totalPages - 1) {
            this.showPage(this.currentPage + 1);
        }
    }

    updatePageNum() {
        if (this.pageNum) {
            this.pageNum.textContent = `${this.currentPage + 1} / ${this.totalPages}`;
        }
    }

    updateButtons() {
        if (this.prevBtn) this.prevBtn.disabled = this.currentPage === 0;
        if (this.nextBtn) this.nextBtn.disabled = this.currentPage === this.totalPages - 1;
    }
}

// ============================================
// COUNTDOWN TO SPECIAL DAY
// ============================================
class Countdown {
    constructor() {
        this.targetDate = new Date(CONFIG.targetDate);
        this.daysEl = DOM['flip-days'];
        this.hoursEl = DOM['flip-hours'];
        this.minutesEl = DOM['flip-minutes'];
        this.secondsEl = DOM['flip-seconds'];
        this.eventNameEl = DOM['event-name'];
        this.eventDateEl = DOM['event-date'];
        this.init();
    }

    init() {
        if (this.eventNameEl) this.eventNameEl.textContent = CONFIG.eventName;
        if (this.eventDateEl) {
            this.eventDateEl.textContent = this.targetDate.toLocaleDateString('en-US', {
                year: 'numeric', month: 'long', day: 'numeric'
            });
        }
        this.update();
        setInterval(() => this.update(), 1000);
    }

    update() {
        const now = new Date();
        const diff = this.targetDate - now;

        if (diff <= 0) {
            this.setValue('days', '00');
            this.setValue('hours', '00');
            this.setValue('minutes', '00');
            this.setValue('seconds', '00');
            return;
        }

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        this.setValue('days', days.toString().padStart(2, '0'));
        this.setValue('hours', hours.toString().padStart(2, '0'));
        this.setValue('minutes', minutes.toString().padStart(2, '0'));
        this.setValue('seconds', seconds.toString().padStart(2, '0'));
    }

    setValue(unit, value) {
        const el = DOM[`flip-${unit}`];
        if (!el) return;
        const top = el.querySelector('.flip-top');
        const bottom = el.querySelector('.flip-bottom');
        if (top) top.textContent = value;
        if (bottom) bottom.textContent = value;
    }
}

// ============================================
// MUSIC PLAYER WITH WEB AUDIO API
// ============================================
class MusicPlayer {
    constructor() {
        this.audio = DOM['audio-player'];
        this.toggle = DOM['player-toggle'];
        this.panel = DOM['player-panel'];
        this.playBtn = DOM['btn-play'];
        this.progressBar = DOM['progress-bar'];
        this.progressFill = DOM['progress-fill'];
        this.progressTime = DOM['progress-time'];
        this.volumeSlider = DOM['volume-slider'];
        this.visualizerCanvas = DOM['visualizer-canvas'];
        this.isPlaying = false;
        this.audioContext = null;
        this.analyser = null;
        this.source = null;
        this.dataArray = null;
        this.visualizerRaf = null;
        this.init();
    }

    init() {
        if (!this.audio) return;

        // Jika file musik belum diganti dengan file asli / gagal dimuat,
        // sembunyikan tombol player daripada membiarkannya terlihat rusak.
        this.audio.addEventListener('error', () => {
            const player = DOM['music-player'];
            if (player) player.style.display = 'none';
        });

        let savedVolume = null;
        try {
            savedVolume = localStorage.getItem('musicVolume');
        } catch (err) {
            // abaikan jika storage tidak tersedia
        }
        if (savedVolume) {
            this.audio.volume = parseFloat(savedVolume) / 100;
            if (this.volumeSlider) this.volumeSlider.value = savedVolume;
        }

        this.toggle?.addEventListener('click', () => {
            this.panel?.classList.toggle('active');
        });

        this.playBtn?.addEventListener('click', () => this.togglePlay());

        this.audio.addEventListener('timeupdate', () => this.updateProgress());
        this.audio.addEventListener('loadedmetadata', () => this.updateProgress());
        this.progressBar?.addEventListener('click', (e) => this.seek(e));

        this.volumeSlider?.addEventListener('input', (e) => {
            const vol = e.target.value / 100;
            this.audio.volume = vol;
            try {
                localStorage.setItem('musicVolume', e.target.value);
            } catch (err) {
                // abaikan jika storage tidak tersedia
            }
        });

        this.audio.addEventListener('ended', () => {
            this.isPlaying = false;
            if (this.playBtn) this.playBtn.textContent = '▶';
            this.stopVisualizer();
        });

        if (this.visualizerCanvas) {
            this.visualizerCanvas.width = 280;
            this.visualizerCanvas.height = 60;
        }
    }

    togglePlay() {
        if (this.isPlaying) {
            this.audio.pause();
            if (this.playBtn) this.playBtn.textContent = '▶';
            this.isPlaying = false;
            this.stopVisualizer();
        } else {
            this.audio.play().catch(e => {
                console.log('Audio play failed:', e);
                window.toast?.show('Musik belum tersedia. Tambahkan file di /music/song.mp3 🎵');
            });
            if (this.playBtn) this.playBtn.textContent = '⏸';
            this.isPlaying = true;
            this.initAudioContext();
        }
    }

    initAudioContext() {
        if (this.audioContext) {
            if (this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            }
            this.startVisualizer();
            return;
        }

        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.analyser = this.audioContext.createAnalyser();
            this.analyser.fftSize = 128;
            this.source = this.audioContext.createMediaElementSource(this.audio);
            this.source.connect(this.analyser);
            this.analyser.connect(this.audioContext.destination);
            this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
            this.startVisualizer();
        } catch (e) {
            console.log('Web Audio API not supported');
        }
    }

    startVisualizer() {
        if (this.visualizerRaf) return;
        this.drawVisualizer();
    }

    stopVisualizer() {
        if (this.visualizerRaf) {
            cancelAnimationFrame(this.visualizerRaf);
            this.visualizerRaf = null;
        }
    }

    drawVisualizer() {
        if (!this.isPlaying || !this.analyser || !this.visualizerCanvas) return;

        const ctx = this.visualizerCanvas.getContext('2d');
        const width = this.visualizerCanvas.width;
        const height = this.visualizerCanvas.height;

        this.analyser.getByteFrequencyData(this.dataArray);

        ctx.clearRect(0, 0, width, height);

        const barCount = 32;
        const barWidth = width / barCount;
        const step = Math.floor(this.dataArray.length / barCount);

        const gradient = ctx.createLinearGradient(0, height, 0, 0);
        gradient.addColorStop(0, '#B76E79');
        gradient.addColorStop(0.5, '#FF69B4');
        gradient.addColorStop(1, '#9B59B6');

        for (let i = 0; i < barCount; i++) {
            const value = this.dataArray[i * step];
            const barHeight = (value / 255) * height * 0.85;
            const x = i * barWidth;
            const y = height - barHeight;

            ctx.fillStyle = gradient;
            ctx.beginPath();
            if (ctx.roundRect) {
                ctx.roundRect(x + 1, y, barWidth - 2, barHeight, 3);
            } else {
                ctx.rect(x + 1, y, barWidth - 2, barHeight);
            }
            ctx.fill();
        }

        this.visualizerRaf = requestAnimationFrame(this.drawVisualizer.bind(this));
    }

    updateProgress() {
        if (!this.audio || !this.audio.duration) return;
        const percent = (this.audio.currentTime / this.audio.duration) * 100;
        if (this.progressFill) this.progressFill.style.width = percent + '%';
        if (this.progressBar) {
            this.progressBar.setAttribute('aria-valuenow', Math.round(percent));
        }

        const current = this.formatTime(this.audio.currentTime);
        const total = this.formatTime(this.audio.duration);
        if (this.progressTime) this.progressTime.textContent = `${current} / ${total}`;
    }

    seek(e) {
        if (!this.audio || !this.audio.duration) return;
        const rect = this.progressBar.getBoundingClientRect();
        const percent = (e.clientX - rect.left) / rect.width;
        this.audio.currentTime = Math.max(0, Math.min(1, percent)) * this.audio.duration;
    }

    formatTime(seconds) {
        if (isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
}

// ============================================
// TOAST NOTIFICATION
// ============================================
class Toast {
    constructor() {
        this.el = DOM['toast'];
        this.messageEl = DOM['toast-message'];
        this.timer = null;
    }

    show(message, duration = 3000) {
        if (!this.el || !this.messageEl) return;

        this.messageEl.textContent = message;
        this.el.classList.add('active');

        if (this.timer) clearTimeout(this.timer);
        this.timer = setTimeout(() => {
            this.el.classList.remove('active');
        }, duration);
    }
}

// ============================================
// PARALLAX & 3D TILT SYSTEM
// ============================================
class ParallaxSystem {
    constructor() {
        this.layers = document.querySelectorAll('[data-speed]');
        this.cards = document.querySelectorAll('.glass-card, .polaroid-frame, .counter-card');
        this.init();
    }

    init() {
        if (State.isMobile || State.prefersReducedMotion) return;

        window.addEventListener('scroll', throttle(() => {
            const scrollY = window.scrollY;
            this.layers.forEach(layer => {
                const speed = parseFloat(layer.dataset.speed) || 0;
                layer.style.transform = `translateY(${scrollY * speed}px)`;
            });
        }, 16), { passive: true });

        this.cards.forEach(card => {
            card.addEventListener('mousemove', (e) => this.onCardMove(e, card));
            card.addEventListener('mouseleave', () => this.onCardLeave(card));
        });
    }

    onCardMove(e, card) {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const cx = rect.width / 2;
        const cy = rect.height / 2;
        const rotateX = (y - cy) / cy * -8;
        const rotateY = (x - cx) / cx * 8;
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;
    }

    onCardLeave(card) {
        card.style.transform = '';
    }
}

// ============================================
// FILM STRIP AUTO-SCROLL
// ============================================
class FilmStrip {
    constructor() {
        this.track = DOM['film-strip-track'];
        this.container = this.track?.parentElement;
        this.scrollAmount = 0;
        this.rafId = null;
        this.isVisible = false;
        this.init();
    }

    init() {
        if (!this.track || !this.container) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                this.isVisible = entry.isIntersecting;
                if (this.isVisible && !this.rafId) {
                    this.scroll();
                }
            });
        }, { threshold: 0.1 });

        observer.observe(this.container);
    }

    scroll() {
        if (!this.isVisible) {
            this.rafId = null;
            return;
        }

        this.scrollAmount += 0.3;
        const maxScroll = this.track.scrollWidth - this.container.clientWidth;

        if (this.scrollAmount >= maxScroll) {
            this.scrollAmount = 0;
        }

        this.container.scrollLeft = this.scrollAmount;
        this.rafId = requestAnimationFrame(this.scroll.bind(this));
    }
}

// ============================================
// QUOTE ROTATOR
// ============================================
class QuoteRotator {
    constructor() {
        this.quotes = [
            { text: "In all the world, there is no heart for me like yours. In all the world, there is no love for you like mine.", author: "Maya Angelou" },
            { text: "I saw that you were perfect, and so I loved you. Then I saw that you were not perfect and I loved you even more.", author: "Angelita Lim" },
            { text: "You are my sun, my moon, and all my stars.", author: "E.E. Cummings" },
            { text: "I love you not because of who you are, but because of who I am when I am with you.", author: "Roy Croft" },
            { text: "If I know what love is, it is because of you.", author: "Hermann Hesse" },
            { text: "You have bewitched me, body and soul, and I love, I love, I love you.", author: "Jane Austen" },
        ];
        this.currentIndex = 0;
        this.textEl = DOM['quote-text'];
        this.authorEl = DOM['quote-author'];
        this.init();
    }

    init() {
        if (!this.textEl) return;
        setInterval(() => this.rotate(), 10000);
    }

    rotate() {
        this.currentIndex = (this.currentIndex + 1) % this.quotes.length;
        const quote = this.quotes[this.currentIndex];

        this.textEl.style.opacity = '0';
        if (this.authorEl) this.authorEl.style.opacity = '0';

        setTimeout(() => {
            this.textEl.textContent = quote.text;
            if (this.authorEl) this.authorEl.textContent = `— ${quote.author}`;
            this.textEl.style.opacity = '1';
            if (this.authorEl) this.authorEl.style.opacity = '1';
        }, 500);
    }
}

// ============================================
// HERO ANIMATIONS (Staggered Reveal)
// ============================================
class HeroAnimations {
    constructor() {
        this.init();
    }

    init() {
        const elements = [
            document.querySelector('.hero-badge'),
            ...document.querySelectorAll('.title-line'),
            document.querySelector('.hero-subtitle'),
            document.querySelector('.hero-3d-heart'),
            document.querySelector('.hero-cta'),
        ];

        elements.forEach((el, i) => {
            if (el) {
                setTimeout(() => el.classList.add('revealed'), 300 + i * 200);
            }
        });

        const scrollIndicator = DOM['scroll-indicator'];
        if (scrollIndicator) {
            window.addEventListener('scroll', throttle(() => {
                if (window.scrollY > 100) {
                    scrollIndicator.style.opacity = '0';
                    scrollIndicator.style.pointerEvents = 'none';
                }
            }, 100), { passive: true });
        }
    }
}

// ============================================
// MAGNETIC BUTTONS
// ============================================
class MagneticButtons {
    constructor() {
        this.buttons = document.querySelectorAll('.btn-magnetic');
        this.init();
    }

    init() {
        if (State.isMobile || State.prefersReducedMotion) return;

        this.buttons.forEach(btn => {
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                btn.style.transform = `translate(${x * 0.25}px, ${y * 0.25}px)`;
            });

            btn.addEventListener('mouseleave', () => {
                btn.style.transform = '';
            });
        });
    }
}

// ============================================
// STORAGE MANAGER
// ============================================
class StorageManager {
    constructor() {
        this.init();
    }

    init() {
        window.addEventListener('beforeunload', () => {
            try {
                localStorage.setItem('scrollPosition', window.scrollY);
            } catch (err) {
                // abaikan jika storage tidak tersedia
            }
        });
    }
}

// ============================================
// FOOTER YEAR UPDATER
// ============================================
function updateFooterYear() {
    const yearEl = DOM['footer-year'];
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }
}

// ============================================
// MAIN INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    cacheDOM();

    // Initialize all systems
    new CustomCursor();
    new ParticleSystem();
    new ScrollReveal();
    new Navigation();
    new LoveCounter();
    new Timeline();
    new Gallery();
    new LoveLetter();
    new MemoryBook();
    new Countdown();
    new MusicPlayer();
    new ParallaxSystem();
    new FilmStrip();
    new QuoteRotator();
    new HeroAnimations();
    new MagneticButtons();
    new StorageManager();

    updateFooterYear();

    // Global toast
    window.toast = new Toast();

    // Welcome toast after delay
    setTimeout(() => {
        window.toast?.show('Welcome to Our Love Story ❤️');
    }, 2500);

    console.log('%c❤️ Our Love Story', 'font-size: 24px; color: #B76E79; font-weight: bold;');
    console.log('%cBuilt with endless love', 'font-size: 14px; color: #FF69B4;');
});

// Export for debugging
window.LoveStory = { CONFIG, State, DOM };
