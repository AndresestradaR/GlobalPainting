/* ============================================
   GLOBAL PAINTING — Elicyon-Inspired Luxury JS
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // NAVIGATION
  // ==========================================
  const nav = document.getElementById('nav');
  const navToggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 80);
  }, { passive: true });

  navToggle.addEventListener('click', () => {
    mobileMenu.classList.toggle('active');
    document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
  });

  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  // ==========================================
  // PRELOAD FRAME IMAGES (64 frames via canvas)
  // ==========================================
  const TOTAL_FRAMES = 64;
  const heroCanvas = document.getElementById('heroCanvas');
  const heroCtx = heroCanvas ? heroCanvas.getContext('2d') : null;
  const frameImages = [];
  let framesLoaded = 0;

  for (let i = 1; i <= TOTAL_FRAMES; i++) {
    const img = new Image();
    img.src = `hero-jpg/frame-${String(i).padStart(3, '0')}.jpg`;
    img.onload = () => {
      framesLoaded++;
      if (framesLoaded === 1) drawFrame(0); // draw first frame immediately
    };
    frameImages.push(img);
  }

  function drawFrame(index) {
    if (!heroCanvas || !heroCtx || !frameImages[index] || !frameImages[index].complete) return;
    heroCanvas.width = heroCanvas.offsetWidth;
    heroCanvas.height = heroCanvas.offsetHeight;
    const img = frameImages[index];
    // Cover fit
    const scale = Math.max(heroCanvas.width / img.width, heroCanvas.height / img.height);
    const w = img.width * scale;
    const h = img.height * scale;
    const x = (heroCanvas.width - w) / 2;
    const y = (heroCanvas.height - h) / 2;
    heroCtx.drawImage(img, x, y, w, h);
  }

  // ==========================================
  // SCROLL-DRIVEN FRAME ANIMATION + HERO TEXT
  // ==========================================
  const heroSection = document.querySelector('.hero');
  const progressBar = document.getElementById('progressBar');
  const heroWords = document.querySelectorAll('.hero-word');
  let lastFrameIndex = -1;

  function updateHero() {
    if (!heroSection) return;
    const rect = heroSection.getBoundingClientRect();
    const sectionHeight = heroSection.offsetHeight - window.innerHeight;
    const scrolled = -rect.top;
    const progress = Math.max(0, Math.min(1, scrolled / sectionHeight));

    // Progress bar
    if (progressBar) progressBar.style.width = (progress * 100) + '%';

    // Frame switching via canvas (only redraw when frame changes)
    const frameIndex = Math.min(TOTAL_FRAMES - 1, Math.floor(progress * TOTAL_FRAMES));
    if (frameIndex !== lastFrameIndex) {
      drawFrame(frameIndex);
      lastFrameIndex = frameIndex;
    }

    // Hero words reveal based on scroll progress
    heroWords.forEach(word => {
      const revealAt = parseFloat(word.dataset.reveal) || 0;
      word.classList.toggle('visible', progress >= revealAt);
    });
  }

  // ==========================================
  // SCROLL INDICATOR FADE
  // ==========================================
  const scrollIndicator = document.getElementById('scrollIndicator');
  function updateScrollIndicator() {
    if (scrollIndicator) {
      scrollIndicator.style.opacity = Math.max(0, 1 - (window.scrollY / 400));
    }
  }

  // ==========================================
  // MANIFESTO — Word-by-word reveal on scroll
  // ==========================================
  const manifestoText = document.getElementById('manifestoText');
  const manifestoWords = manifestoText ? manifestoText.querySelectorAll('.mw') : [];

  function updateManifesto() {
    if (!manifestoText || manifestoWords.length === 0) return;
    const rect = manifestoText.getBoundingClientRect();
    const windowH = window.innerHeight;
    // Start revealing when section enters viewport, finish when it's 30% from top
    const start = windowH;
    const end = windowH * 0.2;
    const progress = Math.max(0, Math.min(1, (start - rect.top) / (start - end)));

    manifestoWords.forEach((word, i) => {
      const wordProgress = i / manifestoWords.length;
      word.classList.toggle('visible', progress > wordProgress);
    });
  }

  // ==========================================
  // PARALLAX IMAGES
  // ==========================================
  const parallaxImages = document.querySelectorAll('.parallax-img');

  function updateParallax() {
    parallaxImages.forEach(el => {
      const rect = el.getBoundingClientRect();
      const speed = parseFloat(el.dataset.speed) || 0.05;
      const center = rect.top + rect.height / 2;
      const windowCenter = window.innerHeight / 2;
      const offset = (center - windowCenter) * speed;
      el.style.transform = `translateY(${offset}px)`;
    });
  }

  // ==========================================
  // ==========================================
  // FLIP GALLERY
  // ==========================================
  const flipGallery = document.getElementById('flipGallery');
  if (flipGallery) {
    const flipImages = [
      'flip-1-raw.jpg',
      'flip-2-sanding.jpg',
      'flip-3-spray.jpg',
      'flip-4-cabinet.jpg',
      'flip-5-finished.jpg',
    ];
    let flipIndex = 0;
    const flipSpeed = 750;
    const flipTiming = { duration: flipSpeed, iterations: 1 };
    const unites = flipGallery.querySelectorAll('.flip-unite');
    const flipCounter = document.getElementById('flipCounter');

    function setFlipImage() {
      unites.forEach(el => {
        el.style.backgroundImage = `url('${flipImages[flipIndex]}')`;
      });
      if (flipCounter) flipCounter.textContent = `${flipIndex + 1} / ${flipImages.length}`;
    }

    function flipTo(newIndex, reverse) {
      const topAnim = reverse
        ? [{ transform: 'rotateX(-90deg)' }, { transform: 'rotateX(-90deg)' }, { transform: 'rotateX(0)' }]
        : [{ transform: 'rotateX(0)' }, { transform: 'rotateX(-90deg)' }, { transform: 'rotateX(-90deg)' }];
      const bottomAnim = reverse
        ? [{ transform: 'rotateX(0)' }, { transform: 'rotateX(90deg)' }, { transform: 'rotateX(90deg)' }]
        : [{ transform: 'rotateX(90deg)' }, { transform: 'rotateX(90deg)' }, { transform: 'rotateX(0)' }];

      flipGallery.querySelector('.flip-overlay-top').animate(topAnim, flipTiming);
      flipGallery.querySelector('.flip-overlay-bottom').animate(bottomAnim, flipTiming);

      flipIndex = newIndex;

      unites.forEach((el, i) => {
        const delay = (reverse && i < 2) || (!reverse && i >= 2) ? flipSpeed - 200 : 0;
        setTimeout(() => {
          el.style.backgroundImage = `url('${flipImages[flipIndex]}')`;
        }, delay);
      });

      setTimeout(() => {
        if (flipCounter) flipCounter.textContent = `${flipIndex + 1} / ${flipImages.length}`;
      }, flipSpeed * 0.5);
    }

    setFlipImage();

    document.getElementById('flipNext').addEventListener('click', () => {
      flipTo((flipIndex + 1) % flipImages.length, false);
    });
    document.getElementById('flipPrev').addEventListener('click', () => {
      flipTo((flipIndex - 1 + flipImages.length) % flipImages.length, true);
    });

    // Auto-advance
    setInterval(() => {
      flipTo((flipIndex + 1) % flipImages.length, false);
    }, 4000);
  }

  // ==========================================
  // ZOOM PARALLAX GALLERY
  // ==========================================
  const zoomSection = document.querySelector('.zoom-parallax');
  if (zoomSection) {
    const heroImg = zoomSection.querySelector('.zm--hero');

    function updateZoomParallax() {
      const rect = zoomSection.getBoundingClientRect();
      const sectionH = zoomSection.offsetHeight - window.innerHeight;
      const scrolled = -rect.top;
      const progress = Math.max(0, Math.min(1, scrolled / sectionH));

      if (heroImg) {
        const scale = 1 + 3 * progress; // zooms from 1x to 4x
        heroImg.style.transform = `scale(${scale})`;
      }
    }

    window.addEventListener('scroll', () => {
      updateZoomParallax();
    }, { passive: true });
  }

  // ==========================================
  // VIDEO SCROLL ZOOM
  // ==========================================
  const videoSection = document.querySelector('.video-scroll');
  if (videoSection) {
    const videoWrapper = document.getElementById('videoWrapper');
    const bgTitle = videoSection.querySelector('.video-scroll-bg-title');

    function updateVideoZoom() {
      const rect = videoSection.getBoundingClientRect();
      const sectionH = videoSection.offsetHeight - window.innerHeight;
      const scrolled = Math.max(0, -rect.top);
      const progress = Math.min(scrolled / sectionH, 1);

      // Scale from 0.4 to 1
      const scale = 0.4 + progress * 0.6;
      const radius = 16 * (1 - progress);

      if (videoWrapper) {
        videoWrapper.style.transform = `scale(${scale})`;
        videoWrapper.style.borderRadius = `${radius}px`;
      }
      // Fade out bg title as video grows over it
      if (bgTitle) {
        bgTitle.style.opacity = Math.max(0, 1 - progress * 3);
      }
    }

    window.addEventListener('scroll', updateVideoZoom, { passive: true });
  }

  // REVEAL ON SCROLL (IntersectionObserver)
  // ==========================================
  const revealElements = document.querySelectorAll('.reveal-up, .reveal-slide-left, .reveal-slide-right');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });
  revealElements.forEach(el => revealObserver.observe(el));

  // ==========================================
  // ANIMATED COUNTERS
  // ==========================================
  const statNumbers = document.querySelectorAll('.stat-number');
  let countersStarted = false;

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !countersStarted) {
        countersStarted = true;
        animateCounters();
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  const statsGrid = document.querySelector('.stats-grid');
  if (statsGrid) counterObserver.observe(statsGrid);

  function animateCounters() {
    statNumbers.forEach(num => {
      const target = parseInt(num.dataset.target, 10);
      const duration = 2200;
      const start = performance.now();
      function tick(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // Smooth easeOutExpo
        const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
        num.textContent = Math.round(eased * target);
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  // ==========================================
  // SMOOTH SCROLL
  // ==========================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        const offset = nav.offsetHeight + 20;
        const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  // ==========================================
  // FORM → WhatsApp
  // ==========================================
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(contactForm));
      let msg = `Hi! I'd like to discuss a project.\n\nName: ${data.name}\nPhone: ${data.phone}`;
      if (data.email) msg += `\nEmail: ${data.email}`;
      if (data.service) msg += `\nService: ${data.service}`;
      if (data.message) msg += `\nDetails: ${data.message}`;
      window.open(`https://wa.me/1XXXXXXXXXX?text=${encodeURIComponent(msg)}`, '_blank');
    });
  }

  // ==========================================
  // RAF SCROLL LOOP
  // ==========================================
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        updateHero();
        updateScrollIndicator();
        updateManifesto();
        updateParallax();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  // Initial calls
  updateHero();
  updateScrollIndicator();
  updateManifesto();
  updateParallax();
});
