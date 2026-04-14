/* ============================================================
   Wedding Invitation — Libiya & Ambady
   JavaScript: Parallax, Particles, Countdown, Scroll Reveals
   ============================================================ */

(() => {
  'use strict';

  // ── Configuration ──
  const WEDDING_DATE = new Date('2026-04-18T18:00:00+05:30');

  const PARTICLE_CONFIG = {
    count: 35,
    colors: [
      'rgba(201, 169, 110, 0.6)',  // gold
      'rgba(201, 169, 110, 0.4)',
      'rgba(128, 0, 32, 0.3)',     // burgundy
      'rgba(224, 201, 146, 0.5)',  // gold-light
      'rgba(143, 166, 128, 0.3)', // sage
    ],
    minSize: 2,
    maxSize: 5,
    speed: 0.3,
  };

  // ── Floating Particles System ──
  class ParticleSystem {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.particles = [];
      this.animationId = null;
      this.resize();
      this.init();
      this.animate();

      window.addEventListener('resize', () => this.resize());
    }

    resize() {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    }

    init() {
      this.particles = [];
      for (let i = 0; i < PARTICLE_CONFIG.count; i++) {
        this.particles.push(this.createParticle());
      }
    }

    createParticle(fromBottom = false) {
      const size = PARTICLE_CONFIG.minSize +
        Math.random() * (PARTICLE_CONFIG.maxSize - PARTICLE_CONFIG.minSize);
      return {
        x: Math.random() * this.canvas.width,
        y: fromBottom
          ? this.canvas.height + size
          : Math.random() * this.canvas.height,
        size,
        speedY: -(0.15 + Math.random() * PARTICLE_CONFIG.speed),
        speedX: (Math.random() - 0.5) * 0.4,
        opacity: 0.2 + Math.random() * 0.5,
        opacityDir: Math.random() > 0.5 ? 1 : -1,
        color: PARTICLE_CONFIG.colors[
          Math.floor(Math.random() * PARTICLE_CONFIG.colors.length)
        ],
        wobblePhase: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.01 + Math.random() * 0.02,
        wobbleAmp: 15 + Math.random() * 25,
      };
    }

    update() {
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];

        // Float upward
        p.y += p.speedY;

        // Gentle horizontal wobble
        p.wobblePhase += p.wobbleSpeed;
        p.x += Math.sin(p.wobblePhase) * 0.3 + p.speedX;

        // Pulse opacity
        p.opacity += p.opacityDir * 0.003;
        if (p.opacity >= 0.7) p.opacityDir = -1;
        if (p.opacity <= 0.15) p.opacityDir = 1;

        // Reset when off screen
        if (p.y < -p.size * 2) {
          this.particles[i] = this.createParticle(true);
        }

        // Wrap horizontally
        if (p.x < -p.size) p.x = this.canvas.width + p.size;
        if (p.x > this.canvas.width + p.size) p.x = -p.size;
      }
    }

    draw() {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

      for (const p of this.particles) {
        this.ctx.save();
        this.ctx.globalAlpha = p.opacity;
        this.ctx.fillStyle = p.color;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        this.ctx.fill();

        // Add a soft glow
        this.ctx.shadowColor = p.color;
        this.ctx.shadowBlur = p.size * 3;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size * 0.5, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.restore();
      }
    }

    animate() {
      this.update();
      this.draw();
      this.animationId = requestAnimationFrame(() => this.animate());
    }
  }

  // ── Parallax Scroll Effect ──
  class ParallaxController {
    constructor() {
      this.elements = document.querySelectorAll('[data-parallax]');
      this.ticking = false;
      this.scrollY = 0;

      if (this.elements.length === 0) return;

      // Store initial positions
      this.initialPositions = [];
      this.elements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        this.initialPositions.push({
          el,
          speed: parseFloat(el.dataset.parallax) || 0.3,
          top: rect.top + window.scrollY,
        });
      });

      window.addEventListener('scroll', () => this.onScroll(), { passive: true });
    }

    onScroll() {
      this.scrollY = window.scrollY;
      if (!this.ticking) {
        requestAnimationFrame(() => this.update());
        this.ticking = true;
      }
    }

    update() {
      for (const item of this.initialPositions) {
        const offset = this.scrollY * item.speed;
        item.el.style.transform = `translateY(${-offset}px)`;
      }
      this.ticking = false;
    }
  }

  // ── Scroll Reveal (Intersection Observer) ──
  class ScrollReveal {
    constructor() {
      this.observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');
              // Don't unobserve — let elements re-animate if scrolled back
            }
          });
        },
        {
          threshold: 0.1,
          rootMargin: '0px 0px -60px 0px',
        }
      );

      document.querySelectorAll('.reveal').forEach((el) => {
        this.observer.observe(el);
      });
    }
  }

  // ── Countdown Timer ──
  class CountdownTimer {
    constructor(targetDate) {
      this.targetDate = targetDate;
      this.elements = {
        days: document.getElementById('countdown-days'),
        hours: document.getElementById('countdown-hours'),
        minutes: document.getElementById('countdown-minutes'),
        seconds: document.getElementById('countdown-seconds'),
      };

      if (!this.elements.days) return;

      this.update();
      this.interval = setInterval(() => this.update(), 1000);
    }

    update() {
      const now = new Date();
      const diff = this.targetDate - now;

      if (diff <= 0) {
        // Wedding day has arrived!
        this.elements.days.textContent = '🎉';
        this.elements.hours.textContent = '💒';
        this.elements.minutes.textContent = '💍';
        this.elements.seconds.textContent = '♥';
        clearInterval(this.interval);
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      this.animateNumber(this.elements.days, days);
      this.animateNumber(this.elements.hours, hours);
      this.animateNumber(this.elements.minutes, minutes);
      this.animateNumber(this.elements.seconds, seconds);
    }

    animateNumber(el, value) {
      const formatted = String(value).padStart(2, '0');
      if (el.textContent !== formatted) {
        el.textContent = formatted;
        // Brief scale animation on change
        el.style.transform = 'scale(1.1)';
        setTimeout(() => {
          el.style.transform = 'scale(1)';
        }, 200);
      }
    }
  }

  // ── Lightbox Controller ──
  class LightboxController {
    constructor() {
      this.lightbox = document.getElementById('lightbox');
      this.lightboxImg = document.getElementById('lightbox-img');
      this.closeBtn = document.getElementById('lightbox-close');
      this.galleryItems = document.querySelectorAll('.gallery-item img');

      if (!this.lightbox || !this.lightboxImg || this.galleryItems.length === 0) return;

      this.galleryItems.forEach(img => {
        img.addEventListener('click', () => this.open(img.src, img.alt));
        img.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') this.open(img.src, img.alt);
        });
      });

      this.closeBtn.addEventListener('click', () => this.close());
      this.lightbox.addEventListener('click', (e) => {
        if (e.target === this.lightbox || e.target === this.lightbox.querySelector('.lightbox-content')) {
          this.close();
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.lightbox.classList.contains('active')) {
          this.close();
        }
      });
    }

    open(src, alt) {
      this.lightboxImg.src = src;
      this.lightboxImg.alt = alt || 'Enlarged photo';
      this.lightbox.classList.add('active');
      document.body.style.overflow = 'hidden'; // Prevent background scrolling
    }

    close() {
      this.lightbox.classList.remove('active');
      document.body.style.overflow = '';
      setTimeout(() => {
        if (!this.lightbox.classList.contains('active')) {
          this.lightboxImg.src = '';
        }
      }, 400); // Wait for transition
    }
  }

  // ── Smooth Entry Animation Orchestration ──
  class EntryAnimator {
    constructor() {
      // Add a slight stagger to top sections on page load
      const topElements = document.querySelectorAll(
        '.hanging-decor, .verse-section, .parents-section, .hero-section'
      );

      topElements.forEach((el, i) => {
        el.style.transitionDelay = `${i * 0.2}s`;
      });
    }
  }

  // ── Initialize Everything ──
  document.addEventListener('DOMContentLoaded', () => {
    // Particles
    const canvas = document.getElementById('particles-canvas');
    if (canvas) {
      new ParticleSystem(canvas);
    }

    // Parallax
    new ParallaxController();

    // Scroll Reveal
    new ScrollReveal();

    // Countdown
    new CountdownTimer(WEDDING_DATE);

    // Lightbox
    new LightboxController();

    // Entry Animations
    new EntryAnimator();

    // ── Loading complete — trigger initial reveals ──
    // Give fonts a moment to load, then reveal top content
    setTimeout(() => {
      document.querySelectorAll('.reveal').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight) {
          el.classList.add('visible');
        }
      });
    }, 100);
  });

})();
