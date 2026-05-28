/* ================================================================
   PORTFOLIO — script.js
   Animations: cursor glow | typing | scroll reveal | stagger |
               counter | 3D tilt | parallax | progress bar |
               ripple | form validation | lazy load |
               dark/light mode | navbar shrink | hamburger |
               smooth scroll | marquee
   ================================================================ */

(function () {
  'use strict';

  /* ============================================================
     [0] LOADER — count up to 100% then hide, dot-wave color syncs theme
     ============================================================ */
  const loader  = document.getElementById('loader');
  const ldPct   = document.getElementById('ld-pct');
  const ldWave  = document.getElementById('ld-wave');

  /* Sync dot-wave color to current theme */
  function syncWaveColor() {
    if (!ldWave) return;
    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    ldWave.setAttribute('color', isDark ? '#00DCDC' : '#1a5f80');
  }
  syncWaveColor();

  let pct = 0;
  const ldTimer = setInterval(() => {
    pct = Math.min(pct + Math.floor(Math.random() * 12 + 3), 98);
    if (ldPct) ldPct.textContent = pct + '%';
  }, 90);

  window.addEventListener('load', () => {
    clearInterval(ldTimer);
    if (ldPct) ldPct.textContent = '100%';
    setTimeout(() => {
      loader && loader.classList.add('out');
    }, 400);
  });

  /* ============================================================
     [1] CUSTOM GLOWING CURSOR (Aerukart signature)
     ============================================================ */
  const cur = document.getElementById('cursor');
  if (cur && window.matchMedia('(min-width: 769px)').matches) {
    let mx = innerWidth / 2, my = innerHeight / 2;
    let cx = mx, cy = my;

    const HOVER_SEL = 'a, button, [role="button"], input, textarea, select, label, .btn, .proj-card, .social-item, .tag';
    const TEXT_SEL  = 'p, span, h1, h2, h3, h4, h5, h6, li';

    document.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      const t = e.target;
      const cl = cur.classList;
      cl.remove('hover', 'text');
      if (t.closest(HOVER_SEL)) { cl.add('hover'); return; }
      if (t.closest(TEXT_SEL) && getComputedStyle(t).cursor !== 'pointer') cl.add('text');
    }, { passive: true });

    document.addEventListener('mousedown', () => cur.classList.add('click'));
    document.addEventListener('mouseup',   () => cur.classList.remove('click'));

    (function tick() {
      cx += (mx - cx) * 0.32;
      cy += (my - cy) * 0.32;
      cur.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
      requestAnimationFrame(tick);
    })();
  }

  /* ============================================================
     [2] DARK / LIGHT MODE — persist in localStorage
     ============================================================ */
  const html      = document.documentElement;
  const themeBtn  = document.getElementById('theme-btn');
  const saved     = localStorage.getItem('portfolio-theme') || 'dark';
  html.setAttribute('data-theme', saved);

  themeBtn && themeBtn.addEventListener('click', () => {
    const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('portfolio-theme', next);
    // cursor always visible — CSS handles theme-specific styling
    // sync quantum color — contrast against background
    const q = document.getElementById('skills-quantum');
    if (q) q.setAttribute('color', next === 'light' ? '#0d2535' : '#c8f5f5');
  });

  // cursor always shown on desktop regardless of theme
  // sync quantum on initial load
  (function() {
    const q = document.getElementById('skills-quantum');
    if (q) q.setAttribute('color', saved === 'light' ? '#0d2535' : '#c8f5f5');
  })();

  /* ============================================================
     [3] HAMBURGER / MOBILE NAV
     ============================================================ */
  const burger  = document.getElementById('burger');
  const mobNav  = document.getElementById('mob-nav');

  burger && burger.addEventListener('click', () => {
    const isOpen = mobNav.classList.toggle('open');
    burger.classList.toggle('open');
    burger.setAttribute('aria-expanded', isOpen);
  });

  mobNav && mobNav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      mobNav.classList.remove('open');
      burger.classList.remove('open');
      burger.setAttribute('aria-expanded', false);
    });
  });

  /* ============================================================
     [4] NAVBAR SHRINK on scroll (liquid glass style)
     ============================================================ */
  const nav = document.querySelector('header');
  window.addEventListener('scroll', () => {
    if (nav) {
      if (window.scrollY > 50) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }
    }
  }, { passive: true });

  /* ============================================================
     [5] GLITCH ROLE ANIMATION  — replaces typing animation
     ============================================================ */
  const ROLES = [
    'Data Science',
    'Machine Learning',
    'Mathematics',
    'Design',
    'System Information',
  ];

  const GLITCH_CHARS = '!<>-_\\/[]{}—=+*^?#@$%&ABCDEFabcdef01234';

  const glitchMain   = document.getElementById('glitch-main');
  const glitchClone1 = document.getElementById('glitch-clone1');
  const glitchClone2 = document.getElementById('glitch-clone2');
  const glitchSR     = document.getElementById('glitch-sr');
  const glitchWrap   = glitchMain && glitchMain.closest('.glitch-wrap');

  if (glitchMain && glitchWrap) {
    let roleIdx   = 0;
    let glitchRAF = null;

    /* ── Set text on all three layers ── */
    function setLayers(text) {
      glitchMain.textContent   = text;
      glitchClone1.textContent = text;
      glitchClone2.textContent = text;
      if (glitchSR) glitchSR.textContent = text;
    }

    /* ── Scramble a string: mix target chars with noise ── */
    function scramble(target, progress /* 0–1 */) {
      return target.split('').map((ch, i) => {
        if (i < Math.floor(target.length * progress)) return ch;
        return GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
      }).join('');
    }

    /* ── Burst of glitch frames then swap to new word ── */
    function glitchSwap(nextWord) {
      const prevWord  = glitchMain.textContent;
      const burstMs   = 420;      // how long glitch burst lasts
      const stepMs    = 38;       // frame interval
      const start     = performance.now();
      glitchWrap.classList.add('glitching');

      function burst(ts) {
        const elapsed  = ts - start;
        const progress = Math.min(elapsed / burstMs, 1);

        /* Gradually reveal next word through scramble */
        const displayed = scramble(nextWord, progress);
        glitchMain.textContent   = displayed;
        glitchClone1.textContent = displayed;
        glitchClone2.textContent = displayed;

        if (progress < 1) {
          glitchRAF = requestAnimationFrame(burst);
        } else {
          /* Done — settle on clean word */
          glitchWrap.classList.remove('glitching');
          setLayers(nextWord);
          /* Schedule next swap */
          setTimeout(triggerGlitch, 2800);
        }
      }
      glitchRAF = requestAnimationFrame(burst);
    }

    function triggerGlitch() {
      roleIdx = (roleIdx + 1) % ROLES.length;
      glitchSwap(ROLES[roleIdx]);
    }

    /* ── Boot: set first word, wait then start cycling ── */
    setLayers(ROLES[0]);
    setTimeout(triggerGlitch, 2400);
  }

  /* ============================================================
     [6] SCROLL REVEAL — staggered fade up (IntersectionObserver)
     ============================================================ */
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('shown');

      /* trigger child progress bars (old bar-fill) */
      e.target.querySelectorAll('.bar-fill[data-w]').forEach(bar => {
        bar.style.width = bar.dataset.w + '%';
      });
      /* trigger new bc-fill bars */
      e.target.querySelectorAll('.bc-fill[data-w]').forEach(bar => {
        setTimeout(() => { bar.style.width = bar.dataset.w + '%'; }, 180);
      });
      /* trigger child counters */
      e.target.querySelectorAll('[data-count]').forEach(animateCounter);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

  /* Also observe skills-chart directly for bc-fill bars */
  const skillsChart = document.querySelector('.skills-chart');
  if (skillsChart) {
    new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.querySelectorAll('.bc-fill[data-w]').forEach((bar, i) => {
          setTimeout(() => { bar.style.width = bar.dataset.w + '%'; }, i * 80 + 100);
        });
      });
    }, { threshold: 0.1 }).observe(skillsChart);
  }

  /* ============================================================
     [7] PROGRESS BAR ANIMATION
     — also triggered when #skills section enters viewport
     ============================================================ */
  const skillsSec = document.getElementById('skills');
  if (skillsSec) {
    new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.querySelectorAll('.bar-fill[data-w]').forEach(bar => {
          setTimeout(() => { bar.style.width = bar.dataset.w + '%'; }, 200);
        });
      });
    }, { threshold: 0.15 }).observe(skillsSec);
  }

  /* ============================================================
     [8] COUNTER ANIMATION — fast random-hundreds countdown to target
     ============================================================ */
  function animateCounter(el) {
    if (el._done) return;
    el._done = true;
    const target = +el.dataset.count;
    const suffix = el.dataset.suf || '';

    /* Phase 1: scramble through random hundreds fast (300ms) */
    const scrambleMs  = 320;
    const scrambleFps = 40;                       // ms per frame
    const scrambleEnd = performance.now() + scrambleMs;

    function scrambleTick() {
      if (performance.now() < scrambleEnd) {
        /* random number in 100–999, same digit count as target */
        const magnitude = Math.pow(10, String(target).length);
        const rand = Math.floor(Math.random() * magnitude);
        el.textContent = rand + suffix;
        setTimeout(scrambleTick, scrambleFps);
      } else {
        /* Phase 2: count DOWN from random high → target */
        const startVal = Math.floor(Math.random() * 400) + 200; // 200–599
        const countDur = 700;
        const steps    = 28;
        const stepMs   = countDur / steps;
        let step       = 0;

        const t = setInterval(() => {
          step++;
          const progress = step / steps;
          // ease-out: fast at start, slow near end
          const eased = 1 - Math.pow(1 - progress, 3);
          const val   = Math.round(startVal - (startVal - target) * eased);
          el.textContent = val + suffix;
          if (step >= steps) {
            el.textContent = target + suffix;
            clearInterval(t);
          }
        }, stepMs);
      }
    }
    scrambleTick();
  }

  /* ============================================================
     [8b] EXPERIENCE — wave dot animation with circle split + 3D popup
     ============================================================ */

  /* ── Straight-line dot travel (no split, no circle) ── */
  (function initWaveDot() {
    const pathEl  = document.getElementById('exp-wave-path');
    const dotMain = document.getElementById('exp-dot-main');
    if (!pathEl || !dotMain) return;

    const TOTAL_LEN = pathEl.getTotalLength(); // straight line = 1200px
    const SPEED     = 0.000085; // loop ~12s (slower, relaxed pace)
    let progress    = 0;
    let lastTs      = null;

    function frame(ts) {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(ts - lastTs, 60);
      lastTs = ts;
      progress = (progress + SPEED * dt) % 1;
      const pt = pathEl.getPointAtLength(progress * TOTAL_LEN);
      dotMain.setAttribute('cx', pt.x.toFixed(2));
      dotMain.setAttribute('cy', pt.y.toFixed(2));
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  })();

  /* ── 3D popup on hover ── */
  document.querySelectorAll('.exp-node').forEach(node => {
    const popup  = node.querySelector('.exp-popup');
    const circle = node.querySelector('.exp-circle');
    if (!popup) return;

    node.addEventListener('mouseenter', () => {
      popup.setAttribute('aria-hidden', 'false');
    });
    node.addEventListener('mouseleave', () => {
      popup.setAttribute('aria-hidden', 'true');
      popup.style.transform = '';
    });

    node.addEventListener('mousemove', e => {
      const cr  = circle.getBoundingClientRect();
      const cx  = cr.left + cr.width  / 2;
      const cy  = cr.top  + cr.height / 2;
      const dx  = (e.clientX - cx) / 120;
      const dy  = (e.clientY - cy) / 120;
      const tY  = dy * -6;
      const tX  = dx *  8;
      popup.style.transform =
        `translateX(-50%) perspective(600px) rotateX(${tY}deg) rotateY(${tX}deg) scale(1)`;
    }, { passive: true });
  });

  /* ============================================================
     [9] 3D TILT on project cards
     ============================================================ */
  document.querySelectorAll('.proj-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r  = card.getBoundingClientRect();
      const x  = ((e.clientX - r.left) / r.width  - .5) * 2;
      const y  = ((e.clientY - r.top)  / r.height - .5) * 2;
      card.style.transform =
        `perspective(800px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg) scale(1.03)`;
      card.style.transition =
        'transform .06s linear, border-color .3s, box-shadow .3s';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform =
        'perspective(800px) rotateX(0) rotateY(0) scale(1)';
      card.style.transition =
        'transform .55s ease, border-color .3s, box-shadow .3s';
    });
  });

  /* ============================================================
     [10] HERO PARALLAX — mouse move shifts orbs
     ============================================================ */
  const heroSec = document.getElementById('hero');
  const orb1    = document.querySelector('.hero-orb-1');
  const orb2    = document.querySelector('.hero-orb-2');
  if (heroSec) {
    heroSec.addEventListener('mousemove', e => {
      const cx = window.innerWidth  / 2;
      const cy = window.innerHeight / 2;
      const dx = (e.clientX - cx) / cx;
      const dy = (e.clientY - cy) / cy;
      if (orb1) orb1.style.transform =
        `translate(${dx * 28}px, ${dy * 20}px)`;
      if (orb2) orb2.style.transform =
        `translate(${-dx * 18}px, ${-dy * 14}px)`;
    }, { passive: true });
  }

  /* ============================================================
     [11] BUTTON RIPPLE EFFECT
     ============================================================ */
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function (e) {
      const r   = this.getBoundingClientRect();
      const el  = document.createElement('span');
      el.className = 'ripple-el';
      Object.assign(el.style, {
        left:   (e.clientX - r.left)  + 'px',
        top:    (e.clientY - r.top)   + 'px',
        width:  '200px',
        height: '200px',
      });
      this.appendChild(el);
      el.addEventListener('animationend', () => el.remove());
    });
  });

  /* ============================================================
     [12] IMAGE LAZY LOADING + FADE-IN
     ============================================================ */
  const imgObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const img = e.target;
      const src = img.dataset.src;
      if (src) {
        img.src = src;
        img.addEventListener('load', () => {
          img.classList.add('lazy-loaded');
          const ph = img.closest('.photo-box, .proj-thumb')
                       ?.querySelector('.photo-placeholder, .thumb-icon');
          ph && ph.classList.add('hide');
        });
      }
      imgObs.unobserve(img);
    });
  }, { rootMargin: '250px' });
  document.querySelectorAll('img[data-src]').forEach(i => imgObs.observe(i));

  /* ============================================================
     [13] FORM VALIDATION
     ============================================================ */
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const name  = document.getElementById('cf-name');
      const email = document.getElementById('cf-email');
      const msg   = document.getElementById('cf-msg');
      const eName = document.getElementById('e-name');
      const eEmail= document.getElementById('e-email');
      const eMsg  = document.getElementById('e-msg');
      const succ  = document.getElementById('f-succ');
      let ok = true;

      // reset
      [name, email, msg].forEach(f => f.classList.remove('invalid'));
      [eName, eEmail, eMsg].forEach(p => p.classList.remove('show'));

      if (!name.value.trim()) {
        name.classList.add('invalid'); eName.classList.add('show'); ok = false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        email.classList.add('invalid'); eEmail.classList.add('show'); ok = false;
      }
      if (msg.value.trim().length < 10) {
        msg.classList.add('invalid');
        eMsg.textContent = msg.value.trim() === ''
          ? 'Pesan tidak boleh kosong.'
          : 'Pesan minimal 10 karakter.';
        eMsg.classList.add('show'); ok = false;
      }

      if (ok) {
        succ.classList.add('show');
        form.reset();
        setTimeout(() => succ.classList.remove('show'), 5000);
      }
    });
  }

  /* ============================================================
     [14] SMOOTH SCROLL — offset for fixed nav
     ============================================================ */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const tgt = document.querySelector(a.getAttribute('href'));
      if (!tgt) return;
      e.preventDefault();
      window.scrollTo({ top: tgt.offsetTop - 80, behavior: 'smooth' });
    });
  });

  /* ============================================================
     [15] MARQUEE — clone for seamless loop
     ============================================================ */
  document.querySelectorAll('.marquee-track').forEach(track => {
    const clone = track.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    track.parentElement.appendChild(clone);
  });

  /* ============================================================
     [16] ANIMATED LIST — vanilla port of AnimatedList component
     Scale + fade in each bc-row when it enters viewport,
     staggered by data-delay attribute.
     ============================================================ */
  (function initAnimatedList() {
    const rows = document.querySelectorAll('.bc-row');
    if (!rows.length) return;

    const listObs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el    = e.target;
        const delay = parseInt(el.dataset.delay || '0', 10);
        setTimeout(() => {
          el.classList.add('al-visible');
          // Trigger bar fill for this row
          el.querySelectorAll('.bc-fill[data-w]').forEach(bar => {
            bar.style.width = bar.dataset.w + '%';
          });
        }, delay);
        listObs.unobserve(el);
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -20px 0px' });

    rows.forEach(row => listObs.observe(row));

    // Hover: mark as selected
    rows.forEach(row => {
      row.addEventListener('mouseenter', () => {
        document.querySelectorAll('.bc-row.al-selected')
          .forEach(r => r.classList.remove('al-selected'));
        row.classList.add('al-selected');
      });
    });
  })();

  /* ============================================================
     [17] PROJECT MODAL — click card → blurred overlay + detail
     ============================================================ */
  (function initProjectModal() {
    const overlay = document.getElementById('proj-modal-overlay');
    const closeBtn= document.getElementById('pm-close');
    if (!overlay) return;

    // DOM refs inside modal
    const pmNum     = document.getElementById('pm-num');
    const pmTitle   = document.getElementById('pm-title');
    const pmTags    = document.getElementById('pm-tags');
    const pmDesc    = document.getElementById('pm-desc');
    const pmFeats   = document.getElementById('pm-features-list');
    const pmLinks   = document.getElementById('pm-links');
    const pmIcon    = document.getElementById('pm-icon');
    const pmImg     = document.getElementById('pm-img');
    const pmImgFall = document.getElementById('pm-img-fallback');

    function openModal(card) {
      const d = card.dataset;

      // Populate
      if (pmNum)   pmNum.textContent   = d.projNum   || '';
      if (pmTitle) pmTitle.textContent = d.projTitle  || '';
      if (pmIcon)  pmIcon.textContent  = d.projIcon   || '📁';

      // Image
      if (pmImg && d.projImg) {
        pmImg.src = d.projImg;
        pmImg.alt = d.projTitle || '';
        pmImg.style.display = 'block';
        if (pmImgFall) pmImgFall.style.display = 'none';
      } else {
        if (pmImg)     pmImg.style.display    = 'none';
        if (pmImgFall) pmImgFall.style.display = 'flex';
      }

      // Tags
      if (pmTags) {
        pmTags.innerHTML = '';
        (d.projTags || '').split(',').forEach(t => {
          const s = document.createElement('span');
          s.className = 'pm-tag';
          s.textContent = t.trim();
          pmTags.appendChild(s);
        });
      }

      // Description
      if (pmDesc) pmDesc.textContent = d.projDesc || '';

      // Features
      if (pmFeats) {
        pmFeats.innerHTML = '';
        (d.projFeatures || '').split('|').forEach(f => {
          if (!f.trim()) return;
          const li = document.createElement('li');
          li.textContent = f.trim();
          pmFeats.appendChild(li);
        });
      }

      // Links
      if (pmLinks) {
        pmLinks.innerHTML = '';
        if (d.projDemo && d.projDemo !== '#') {
          const a = document.createElement('a');
          a.href = d.projDemo; a.target = '_blank'; a.rel = 'noopener';
          a.className = 'pm-link-btn primary'; a.textContent = '↗ Live Demo';
          pmLinks.appendChild(a);
        }
        if (d.projGithub && d.projGithub !== '#') {
          const a = document.createElement('a');
          a.href = d.projGithub; a.target = '_blank'; a.rel = 'noopener';
          a.className = 'pm-link-btn ghost'; a.textContent = '⌥ GitHub';
          pmLinks.appendChild(a);
        }
        if (!pmLinks.children.length) {
          pmLinks.innerHTML = '<span style="color:var(--txt-mute);font-size:13px">Links coming soon…</span>';
        }
      }

      overlay.classList.add('open');
      document.body.style.overflow = 'hidden';
    }

    function closeModal() {
      overlay.classList.remove('open');
      document.body.style.overflow = '';
    }

    // Open on card click (but not on link clicks inside card)
    document.querySelectorAll('.proj-card').forEach(card => {
      card.addEventListener('click', e => {
        if (e.target.closest('.proj-link')) return; // let links work normally
        openModal(card);
      });
    });

    // Close on backdrop click or close button
    overlay.addEventListener('click', e => {
      if (e.target === overlay) closeModal();
    });
    closeBtn && closeBtn.addEventListener('click', closeModal);

    // Close on Escape
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeModal();
    });
  })();

  /* ============================================================
     SKILLS VISUAL — Canvas particle constellation animation
     ============================================================ */
  (function initSkillsCanvas() {
    const canvas = document.getElementById('skills-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const TECHS = [
      { label: 'JS',     color: '#F7DF1E', r: 22 },
      { label: 'Python', color: '#3776AB', r: 20 },
      { label: 'Java',   color: '#E76F00', r: 18 },
      { label: 'HTML5',  color: '#E34F26', r: 20 },
      { label: 'CSS3',   color: '#1572B6', r: 19 },
      { label: 'MySQL',  color: '#4479A1', r: 17 },
      { label: 'Excel',  color: '#217346', r: 18 },
      { label: 'Word',   color: '#2B5796', r: 18 },
    ];

    let W, H, nodes = [], raf2 = 0, t = 0;

    function resize() {
      W = canvas.offsetWidth;
      H = canvas.offsetHeight;
      canvas.width  = W * (window.devicePixelRatio || 1);
      canvas.height = H * (window.devicePixelRatio || 1);
      ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);
      buildNodes();
    }

    function buildNodes() {
      nodes = TECHS.map((tech, i) => {
        const angle = (i / TECHS.length) * Math.PI * 2 - Math.PI / 2;
        const rx = W * 0.33, ry = H * 0.30;
        return {
          ...tech,
          baseX: W / 2 + rx * Math.cos(angle),
          baseY: H / 2 + ry * Math.sin(angle),
          x: W / 2 + rx * Math.cos(angle),
          y: H / 2 + ry * Math.sin(angle),
          phase: i * (Math.PI * 2 / TECHS.length),
          alpha: 0,
        };
      });
    }

    function ac(opacity) {
      return document.documentElement.getAttribute('data-theme') === 'light'
        ? `rgba(26,95,128,${opacity})`
        : `rgba(0,220,220,${opacity})`;
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      t += 0.008;

      // Constellation lines
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 170) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = ac((1 - d / 170) * 0.20 * Math.min(a.alpha, b.alpha));
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      // Centre pulse
      const pr = 5 + Math.sin(t * 2.5) * 3;
      const cg = ctx.createRadialGradient(W/2, H/2, 0, W/2, H/2, pr + 22);
      cg.addColorStop(0, ac(0.28));
      cg.addColorStop(1, ac(0));
      ctx.beginPath(); ctx.arc(W/2, H/2, pr + 22, 0, Math.PI*2);
      ctx.fillStyle = cg; ctx.fill();
      ctx.beginPath(); ctx.arc(W/2, H/2, pr, 0, Math.PI*2);
      ctx.fillStyle = ac(0.75); ctx.fill();

      // Nodes
      nodes.forEach(n => {
        n.x = n.baseX + Math.cos(t * 0.6 + n.phase) * 12;
        n.y = n.baseY + Math.sin(t * 0.45 + n.phase) * 8;
        n.alpha = Math.min(n.alpha + 0.014, 1);

        // Glow halo
        const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r * 2.5);
        g.addColorStop(0, n.color + 'aa');
        g.addColorStop(1, n.color + '00');
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r * 2.5, 0, Math.PI*2);
        ctx.fillStyle = g; ctx.globalAlpha = n.alpha * 0.65; ctx.fill();
        ctx.globalAlpha = 1;

        // Circle fill
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI*2);
        ctx.fillStyle = n.color + '20'; ctx.fill();
        ctx.strokeStyle = n.color + 'bb';
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = n.alpha; ctx.stroke(); ctx.globalAlpha = 1;

        // Label
        ctx.font = `600 ${Math.max(8, n.r * 0.52)}px "Space Grotesk",sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = n.color;
        ctx.globalAlpha = n.alpha;
        ctx.fillText(n.label, n.x, n.y);
        ctx.globalAlpha = 1;
      });

      raf2 = requestAnimationFrame(draw);
    }

    const visual = canvas.closest('.skills-visual');
    if (visual) {
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting) { if (raf2 === 0) { resize(); draw(); } }
        else { cancelAnimationFrame(raf2); raf2 = 0; }
      }, { threshold: 0.1 }).observe(visual);
    }

    window.addEventListener('resize', () => { if (raf2 !== 0) resize(); }, { passive: true });
  })();

  /* ============================================================
     DOWNLOAD CV — generate plain-text document on click
     ============================================================ */
  (function initCVDownload() {
    const btn = document.getElementById('cv-download-btn');
    if (!btn) return;

    btn.addEventListener('click', function (e) {
      // Only intercept if the real assets/cv.pdf doesn't exist
      // We generate a plain-text CV as fallback/default
      e.preventDefault();

      const cvText = [
        '════════════════════════════════════════════════════',
        '                   CURRICULUM VITAE                 ',
        '════════════════════════════════════════════════════',
        '',
        'Nama        : Your Name',
        'Lokasi      : Surabaya, Indonesia',
        'Email       : yourname@email.com',
        'LinkedIn    : linkedin.com/in/yourname',
        'GitHub      : github.com/yourname',
        '',
        '────────────────────────────────────────────────────',
        '  PROFIL',
        '────────────────────────────────────────────────────',
        'Seorang Software Engineer berbasis di Surabaya dengan',
        'passion besar dalam membangun aplikasi yang fungsional,',
        'elegan secara teknis, dan maintainable jangka panjang.',
        'Fokus utama pada backend development dan arsitektur sistem.',
        '',
        '────────────────────────────────────────────────────',
        '  PENDIDIKAN',
        '────────────────────────────────────────────────────',
        'S1 Teknik Informatika                    2020 – 2024',
        'Institut / Universitas Anda · Surabaya',
        '  · IPK 3.7x / 4.00 — Predikat Cumlaude',
        '  · Anggota UKM Programming & Robotika',
        '  · Capstone: Sistem manajemen proyek real-time',
        '',
        '────────────────────────────────────────────────────',
        '  PENGALAMAN KERJA',
        '────────────────────────────────────────────────────',
        'Backend Developer Intern              Jan – Jun 2024',
        'PT. Startup Teknologi Indonesia · Remote',
        '  · REST API Node.js & Express — notifikasi real-time',
        '  · Optimasi PostgreSQL, performa endpoint +40%',
        '  · Tim 5 orang, metodologi Agile / Scrum',
        '',
        'Lead Web Developer                        2022 – 2023',
        'Himpunan Mahasiswa Informatika · Kampus',
        '  · Pimpin tim 4 dev, website resmi organisasi',
        '  · Sistem registrasi event, 200+ pengguna aktif',
        '  · Deployment VPS Linux & Nginx',
        '',
        '────────────────────────────────────────────────────',
        '  TECH STACK',
        '────────────────────────────────────────────────────',
        'Languages   : JavaScript (85%), Python (80%), Java (72%)',
        'Frontend    : HTML5 (92%), CSS3 (90%)',
        'Database    : MySQL (78%)',
        'Tools       : Docker, Git/GitHub, Linux/Bash, CI/CD',
        '              AWS EC2, Nginx, REST API, GraphQL',
        '              Postman, Agile/Scrum, Jira, Figma',
        'Office      : Microsoft Excel (82%), Microsoft Word (88%)',
        '',
        '────────────────────────────────────────────────────',
        '  PROYEK UNGGULAN',
        '────────────────────────────────────────────────────',
        'TaskFlow — Project Management App',
        '  · Node.js · React · Socket.io · PostgreSQL · Docker',
        '  · Kanban board real-time, 50+ concurrent users',
        '',
        'SecureAuth — Auth Microservice',
        '  · Go · Redis · JWT · OAuth 2.0 · Docker',
        '  · JWT rotation, rate limiting, audit log',
        '',
        'DataLens — Analytics Dashboard',
        '  · Python · FastAPI · Chart.js · MongoDB · AWS S3',
        '  · Visualisasi real-time, export PDF, Redis caching',
        '',
        '────────────────────────────────────────────────────',
        '  SERTIFIKASI',
        '────────────────────────────────────────────────────',
        '  · AWS Certified Cloud Practitioner              2023',
        '  · Node.js Application Development (edX / IBM)  2023',
        '  · Meta Front-End Developer (Coursera)           2023',
        '',
        '════════════════════════════════════════════════════',
        '  © 2025 Your Name — yourname@email.com           ',
        '════════════════════════════════════════════════════',
      ].join('\n');

      const blob = new Blob([cvText], { type: 'text/plain;charset=utf-8' });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href     = url;
      a.download = 'CV_YourName.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  })();


})();