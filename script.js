/* ══════════════════════════════════════════════════════════
   MR. HEALTHY — script.js
   Anti-gravity effects, scroll reveals, interactions
   ══════════════════════════════════════════════════════════ */

'use strict';

/* ── Utility ── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ════════════════════════════════════════════════════════
   1. HERO PARTICLE CANVAS
   Tiny glowing orbs that drift upward (reverse gravity)
════════════════════════════════════════════════════════ */
(function initParticleCanvas() {
  const canvas = $('#particle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const COLORS = [
    'rgba(45,140,106,',    // green
    'rgba(77,200,120,',    // light green
    'rgba(201,168,76,',    // gold
    'rgba(123,45,94,',     // beet
    'rgba(107,232,154,',   // mint
    'rgba(245,213,71,',    // lemon
  ];

  let W, H, particles = [];

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
    spawnParticles();
  }

  function randomColor() {
    return COLORS[Math.floor(Math.random() * COLORS.length)];
  }

  function makeParticle() {
    const col = randomColor();
    return {
      x:   Math.random() * W,
      y:   H + Math.random() * 200,
      r:   Math.random() * 3 + 1,
      vx:  (Math.random() - 0.5) * 0.5,
      vy: -(Math.random() * 0.8 + 0.3),
      col,
      alpha: 0,
      maxAlpha: Math.random() * 0.5 + 0.2,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.004 + 0.003,
    };
  }

  function spawnParticles() {
    const count = Math.min(120, Math.floor((W * H) / 8000));
    particles = Array.from({ length: count }, makeParticle);
    particles.forEach(p => {
      p.y = Math.random() * H; // spread initially
    });
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    particles.forEach(p => {
      // wobble
      p.x += p.vx + Math.sin(Date.now() * p.speed + p.phase) * 0.4;
      p.y += p.vy;

      // fade in / out
      if (p.y > H * 0.8) p.alpha = Math.min(p.alpha + 0.01, p.maxAlpha);
      if (p.y < H * 0.1) p.alpha = Math.max(p.alpha - 0.015, 0);

      // reset
      if (p.y < -20) Object.assign(p, makeParticle(), { alpha: 0 });

      // draw glow
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
      grad.addColorStop(0, p.col + p.alpha + ')');
      grad.addColorStop(1, p.col + '0)');
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // core dot
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.col + Math.min(p.alpha * 2, 0.9) + ')';
      ctx.fill();
    });

    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  resize();
  draw();
})();


/* ════════════════════════════════════════════════════════
   2. NAVBAR — scroll behaviour + hamburger
════════════════════════════════════════════════════════ */
(function initNavbar() {
  const nav      = $('#navbar');
  const burger   = $('#hamburger-btn');
  const mob      = $('#mobile-menu');
  const mobLinks = $$('.mob-link');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  function toggleMenu(open) {
    mob.classList.toggle('open', open);
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    mob.setAttribute('aria-hidden', !open);
  }

  burger.addEventListener('click', () => toggleMenu(!mob.classList.contains('open')));
  mobLinks.forEach(l => l.addEventListener('click', () => toggleMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') toggleMenu(false); });
})();


/* ════════════════════════════════════════════════════════
   3. SCROLL REVEAL (IntersectionObserver)
════════════════════════════════════════════════════════ */
(function initReveal() {
  const els = $$('.reveal, .reveal-left, .reveal-right');
  if (!els.length || !('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('revealed'));
    return;
  }

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('revealed');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  els.forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 0.08}s`;
    io.observe(el);
  });
})();


/* ════════════════════════════════════════════════════════
   4. HERO LOGO — mouse parallax 3D tilt
════════════════════════════════════════════════════════ */
(function initLogoTilt() {
  const wrap = $('#hero-logo-wrap');
  const spinner = $('#logo-spinner');
  if (!wrap || !spinner) return;

  let raf;
  let tx = 0, ty = 0, cx = 0, cy = 0;

  document.addEventListener('mousemove', e => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    tx = ((e.clientX / vw) - 0.5) * 20;
    ty = ((e.clientY / vh) - 0.5) * -14;
  });

  function animate() {
    cx += (tx - cx) * 0.06;
    cy += (ty - cy) * 0.06;
    spinner.style.transform = `rotateY(${cx}deg) rotateX(${cy}deg)`;
    wrap.style.transform = `translate(${cx * 0.3}px, ${cy * 0.3}px)`;
    raf = requestAnimationFrame(animate);
  }
  animate();
})();


/* ════════════════════════════════════════════════════════
   5. HERO SCROLL — fade content + slow floaters
════════════════════════════════════════════════════════ */
(function initHeroScroll() {
  const content = $('#hero-content');
  const floats  = $('#float-field');
  const indicator = $('#scroll-indicator');

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    const heroH = window.innerHeight;
    const progress = Math.min(y / heroH, 1);

    if (content) {
      content.style.opacity = 1 - progress * 1.5;
      content.style.transform = `translateY(${progress * 60}px)`;
    }
    if (floats) {
      floats.style.transform = `translateY(${progress * 120}px)`;
      floats.style.opacity = 1 - progress;
    }
    if (indicator) {
      indicator.style.opacity = 1 - progress * 4;
    }
  }, { passive: true });
})();


/* ════════════════════════════════════════════════════════
   6. NUTRITION PANELS — hover beam connector
   Draws an SVG line from the panel to the central wrap
════════════════════════════════════════════════════════ */
(function initNutritionBeams() {
  const arena = $('#nutr-arena');
  const svg   = $('#beam-svg');
  const center = $('#central-wrap');
  if (!arena || !svg || !center) return;

  const panels = $$('.nutr-panel', arena);

  function getCenterPoint(el) {
    const arenaRect = arena.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    return {
      x: elRect.left + elRect.width  / 2 - arenaRect.left,
      y: elRect.top  + elRect.height / 2 - arenaRect.top,
    };
  }

  let activeLine = null;

  function drawBeam(panel) {
    clearBeam();
    const from = getCenterPoint(panel);
    const to   = getCenterPoint(center);

    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', from.x);
    line.setAttribute('y1', from.y);
    line.setAttribute('x2', to.x);
    line.setAttribute('y2', to.y);
    line.setAttribute('stroke', 'rgba(45,140,106,0.55)');
    line.setAttribute('stroke-width', '1.5');
    line.setAttribute('stroke-dasharray', '6 4');
    line.setAttribute('stroke-linecap', 'round');
    line.style.transition = 'opacity 0.3s';

    // Glow duplicate
    const glow = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    glow.setAttribute('x1', from.x); glow.setAttribute('y1', from.y);
    glow.setAttribute('x2', to.x);   glow.setAttribute('y2', to.y);
    glow.setAttribute('stroke', 'rgba(45,140,106,0.2)');
    glow.setAttribute('stroke-width', '6');
    glow.setAttribute('stroke-linecap', 'round');

    // Dot at panel end
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('cx', from.x);
    dot.setAttribute('cy', from.y);
    dot.setAttribute('r', '4');
    dot.setAttribute('fill', 'rgba(77,200,120,0.9)');

    // Animate dash
    let offset = 0;
    const animDash = () => {
      if (!activeLine) return;
      offset -= 1;
      line.setAttribute('stroke-dashoffset', offset);
      requestAnimationFrame(animDash);
    };

    svg.appendChild(glow);
    svg.appendChild(line);
    svg.appendChild(dot);
    activeLine = { line, glow, dot };

    // Pulse center wrap
    center.classList.add('cw-pulsing');
    requestAnimationFrame(animDash);
  }

  function clearBeam() {
    if (activeLine) {
      [activeLine.line, activeLine.glow, activeLine.dot].forEach(el => {
        if (el && el.parentNode) el.parentNode.removeChild(el);
      });
      activeLine = null;
    }
    center.classList.remove('cw-pulsing');
  }

  panels.forEach(panel => {
    panel.addEventListener('mouseenter', () => drawBeam(panel));
    panel.addEventListener('mouseleave', clearBeam);
    panel.addEventListener('focus',      () => drawBeam(panel));
    panel.addEventListener('blur',       clearBeam);
  });

  // Add cw-pulsing style dynamically
  const style = document.createElement('style');
  style.textContent = `
    .cw-pulsing .cw-img {
      box-shadow: 0 0 60px rgba(45,140,106,0.7), 0 0 120px rgba(45,140,106,0.4) !important;
      transition: box-shadow 0.3s !important;
    }
  `;
  document.head.appendChild(style);
})();


/* ════════════════════════════════════════════════════════
   7. MENU GALLERY — drag scroll + arrow buttons
════════════════════════════════════════════════════════ */
(function initGallery() {
  const track = $('#gallery-track');
  const btnL  = $('#arr-left');
  const btnR  = $('#arr-right');
  if (!track) return;

  // Drag scroll
  let isDown = false, startX, scrollLeft;

  track.addEventListener('mousedown', e => {
    isDown = true;
    track.style.cursor = 'grabbing';
    startX = e.pageX - track.offsetLeft;
    scrollLeft = track.scrollLeft;
  });
  document.addEventListener('mouseup', () => {
    isDown = false;
    if (track) track.style.cursor = 'grab';
  });
  track.addEventListener('mousemove', e => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - track.offsetLeft;
    track.scrollLeft = scrollLeft - (x - startX) * 1.4;
  });

  // Arrow buttons
  const SCROLL_AMT = 400;
  btnL && btnL.addEventListener('click', () => {
    track.scrollBy({ left: -SCROLL_AMT, behavior: 'smooth' });
  });
  btnR && btnR.addEventListener('click', () => {
    track.scrollBy({ left: SCROLL_AMT, behavior: 'smooth' });
  });

  // Touch support
  let touchStartX = 0;
  track.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].screenX;
    if (Math.abs(diff) > 40) track.scrollBy({ left: diff > 0 ? SCROLL_AMT : -SCROLL_AMT, behavior: 'smooth' });
  }, { passive: true });
})();


/* ════════════════════════════════════════════════════════
   8. FOOTER DANCING FIGURES CANVAS
   Tiny stick-people silhouettes that do a loop animation
════════════════════════════════════════════════════════ */
(function initDanceCanvas() {
  const canvas = $('#dance-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, figures = [];
  const FIGURE_COUNT = 18;

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
    initFigures();
  }

  function makeFigure() {
    return {
      x:     Math.random() * W,
      y:     Math.random() * H,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.02 + 0.01,
      scale: Math.random() * 0.8 + 0.4,
      vx:    (Math.random() - 0.5) * 0.4,
    };
  }

  function initFigures() {
    figures = Array.from({ length: FIGURE_COUNT }, makeFigure);
  }

  function drawFigure(f, t) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.scale, f.scale);

    const bob  = Math.sin(t * f.speed * 10 + f.phase) * 4;
    const armL = Math.sin(t * f.speed * 8  + f.phase) * 30;
    const armR = -armL;
    const legL = Math.sin(t * f.speed * 8  + f.phase) * 20;
    const legR = -legL;

    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth   = 2;
    ctx.lineCap     = 'round';
    ctx.lineJoin    = 'round';

    // Head
    ctx.beginPath();
    ctx.arc(0, bob - 20, 6, 0, Math.PI * 2);
    ctx.stroke();

    // Body
    ctx.beginPath();
    ctx.moveTo(0, bob - 14);
    ctx.lineTo(0, bob + 10);
    ctx.stroke();

    // Arms
    const toRad = deg => deg * Math.PI / 180;
    ctx.beginPath();
    ctx.moveTo(0, bob - 8);
    ctx.lineTo(Math.sin(toRad(armL)) * 14, bob - 8 + Math.abs(Math.cos(toRad(armL))) * 10 - 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, bob - 8);
    ctx.lineTo(Math.sin(toRad(armR)) * -14, bob - 8 + Math.abs(Math.cos(toRad(armR))) * 10 - 8);
    ctx.stroke();

    // Legs
    ctx.beginPath();
    ctx.moveTo(0, bob + 10);
    ctx.lineTo(Math.sin(toRad(legL)) * 10, bob + 10 + Math.cos(toRad(legL)) * 14);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, bob + 10);
    ctx.lineTo(Math.sin(toRad(legR)) * -10, bob + 10 + Math.cos(toRad(legR)) * 14);
    ctx.stroke();

    ctx.restore();
  }

  let t = 0;
  function loop() {
    ctx.clearRect(0, 0, W, H);
    t += 1;

    figures.forEach(f => {
      f.x += f.vx;
      if (f.x < -30) f.x = W + 30;
      if (f.x > W + 30) f.x = -30;
      drawFigure(f, t);
    });

    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', resize);
  resize();
  loop();
})();


/* ════════════════════════════════════════════════════════
   9. BACK TO TOP BUTTON
════════════════════════════════════════════════════════ */
(function initBackToTop() {
  const btn = $('#btt-btn');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    const show = window.scrollY > 400;
    btn.hidden = !show;
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();


/* ════════════════════════════════════════════════════════
   10. ACTIVE NAV LINK HIGHLIGHT (on scroll)
════════════════════════════════════════════════════════ */
(function initActiveNav() {
  const sections = $$('section[id], footer[id]');
  const links    = $$('.nav-link');
  if (!sections.length || !links.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(l => l.classList.remove('active'));
        const active = links.find(l => l.getAttribute('href') === `#${e.target.id}`);
        if (active) active.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => io.observe(s));

  // Add active style dynamically
  const style = document.createElement('style');
  style.textContent = `
    .nav-link.active { color: #fff !important; }
    .nav-link.active::after { width: 100% !important; }
  `;
  document.head.appendChild(style);
})();


/* ════════════════════════════════════════════════════════
   11. NEWSLETTER FORM — simple validation feedback
════════════════════════════════════════════════════════ */
(function initNewsletter() {
  const form = $('#newsletter-form');
  const input = $('#nl-email');
  if (!form || !input) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const val = input.value.trim();
    if (!val || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      input.style.borderBottom = '1px solid #c0392b';
      input.focus();
      return;
    }
    // Success feedback
    form.innerHTML = `<span style="color:#4DC878;font-size:.88rem;font-weight:600;padding:8px 0;display:block;">
      ✓ You're on the list! Welcome to Mr. Healthy.
    </span>`;
  });
})();


/* ════════════════════════════════════════════════════════
   12. SMOOTH ANCHOR NAVIGATION
════════════════════════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = 80; // navbar height
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});


/* ════════════════════════════════════════════════════════
   13. CURSOR RIPPLE on click (subtle premium touch)
════════════════════════════════════════════════════════ */
(function initRipple() {
  const style = document.createElement('style');
  style.textContent = `
    .click-ripple {
      position: fixed;
      width: 20px; height: 20px;
      border-radius: 50%;
      border: 2px solid rgba(45,140,106,0.6);
      pointer-events: none;
      z-index: 99999;
      transform: translate(-50%,-50%) scale(0);
      animation: rippleOut 0.55s ease-out forwards;
    }
    @keyframes rippleOut {
      to { transform: translate(-50%,-50%) scale(3.5); opacity: 0; }
    }
  `;
  document.head.appendChild(style);

  document.addEventListener('click', e => {
    const el = document.createElement('div');
    el.className = 'click-ripple';
    el.style.left = e.clientX + 'px';
    el.style.top  = e.clientY + 'px';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 600);
  });
})();
