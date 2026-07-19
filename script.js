/* ═══════════════════════════════════════════════════════════════
   skornuta.dev — interaction engine
   Vanilla JS · rAF-lerped motion · transform/opacity only
   Degrades gracefully: no-JS, touch devices, reduced motion
   ═══════════════════════════════════════════════════════════════ */
(() => {
  'use strict';

  /* ── Environment flags (live) ─────────────────────────────── */
  const rmQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fpQuery = window.matchMedia('(pointer: fine)');
  const reducedMotion = () => rmQuery.matches;
  const finePointer = () => fpQuery.matches;
  const motionOK = () => finePointer() && !reducedMotion();

  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  /* ── Footer year ──────────────────────────────────────────── */
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  /* ── Header state + scroll progress (one passive listener) ── */
  const header = document.querySelector('[data-header]');
  const progress = document.querySelector('.scroll-progress');
  let scrollTicking = false;

  const onScroll = () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      if (header) header.classList.toggle('scrolled', y > 8);
      if (progress) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.transform = `scaleX(${max > 0 ? clamp(y / max, 0, 1) : 0})`;
      }
      scrollTicking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── Mobile menu ──────────────────────────────────────────── */
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const menu = document.querySelector('[data-menu]');
  let menuOpen = false;
  let menuCloseTimer = null;

  const setMenu = (open) => {
    if (!menu || !menuToggle || open === menuOpen) return;
    menuOpen = open;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('menu-open', open);
    clearTimeout(menuCloseTimer);

    if (open) {
      menu.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('open')));
      const firstLink = menu.querySelector('a');
      if (firstLink) firstLink.focus({ preventScroll: true });
    } else {
      menu.classList.remove('open');
      menuCloseTimer = window.setTimeout(() => { menu.hidden = true; }, 360);
      menuToggle.focus({ preventScroll: true });
    }
  };

  if (menuToggle && menu) {
    menuToggle.addEventListener('click', () => setMenu(!menuOpen));
    menu.querySelectorAll('[data-menu-link]').forEach((a) =>
      a.addEventListener('click', () => setMenu(false))
    );
    document.addEventListener('keydown', (e) => {
      if (!menuOpen) return;
      if (e.key === 'Escape') { setMenu(false); return; }
      if (e.key === 'Tab') {
        // simple focus trap inside the menu
        const focusables = menu.querySelectorAll('a[href]');
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    // closing the menu if the viewport grows to desktop
    window.matchMedia('(min-width: 860px)').addEventListener('change', (e) => {
      if (e.matches) setMenu(false);
    });
  }

  /* ── Active section in nav ────────────────────────────────── */
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sectionById = new Map();
  navLinks.forEach((link) => {
    const id = (link.getAttribute('href') || '').replace('#', '');
    const sec = document.getElementById(id);
    if (sec) sectionById.set(id, { link, sec });
  });

  if ('IntersectionObserver' in window && sectionById.size) {
    const clearCurrent = () => navLinks.forEach((l) => l.removeAttribute('aria-current'));
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          clearCurrent();
          const hit = sectionById.get(entry.target.id);
          if (hit) hit.link.setAttribute('aria-current', 'true');
        });
      },
      { rootMargin: '-38% 0px -55% 0px', threshold: 0 }
    );
    sectionById.forEach(({ sec }) => spy.observe(sec));
    // clear highlight when back on the hero
    const hero = document.getElementById('top');
    if (hero) {
      new IntersectionObserver(
        (entries) => entries.forEach((en) => en.isIntersecting && clearCurrent()),
        { rootMargin: '0px 0px -60% 0px' }
      ).observe(hero);
    }
  }

  /* ── Reveal on scroll (staggered per parent) ──────────────── */
  const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));

  // pre-compute sibling stagger
  const groups = new Map();
  revealEls.forEach((el) => {
    const parent = el.parentElement;
    if (!groups.has(parent)) groups.set(parent, 0);
    const i = groups.get(parent);
    el.style.setProperty('--d', `${Math.min(i * 90, 450)}ms`);
    groups.set(parent, i + 1);
  });

  if (reducedMotion() || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  }

  /* ── Boot log typewriter ──────────────────────────────────── */
  const bootList = document.querySelector('[data-bootlog]');
  if (bootList) {
    const items = Array.from(bootList.querySelectorAll('li'));
    const texts = items.map((li) => li.textContent || '');

    const fillInstantly = () => items.forEach((li, i) => { li.textContent = texts[i]; });

    if (reducedMotion()) {
      fillInstantly(); // static terminal output, no typing
    } else {
      items.forEach((li) => { li.textContent = ''; });
      let started = false;

      const typeLine = (idx) => {
        if (idx >= items.length) return;
        const li = items[idx];
        const text = texts[idx];
        let char = 0;
        const tick = () => {
          if (reducedMotion()) { fillInstantly(); return; }
          char += 1;
          li.textContent = text.slice(0, char);
          if (char < text.length) {
            window.setTimeout(tick, 12 + Math.random() * 22);
          } else {
            window.setTimeout(() => typeLine(idx + 1), 200);
          }
        };
        tick();
      };

      const startWhenVisible = () => {
        if (started) return;
        started = true;
        window.setTimeout(() => typeLine(0), 450);
      };

      if ('IntersectionObserver' in window) {
        const bootIO = new IntersectionObserver(
          (entries) => entries.forEach((en) => {
            if (en.isIntersecting) { startWhenVisible(); bootIO.disconnect(); }
          }),
          { threshold: 0.25 }
        );
        bootIO.observe(bootList);
      } else {
        startWhenVisible();
      }
    }
  }

  /* ── Marquee: duplicate track for a seamless -50% loop ────── */
  const marqueeTrack = document.querySelector('[data-marquee]');
  if (marqueeTrack) marqueeTrack.innerHTML += marqueeTrack.innerHTML;

  /* ── Card spotlight (cheap, direct custom-property set) ───── */
  if (finePointer()) {
    document.querySelectorAll('[data-spotlight]').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      }, { passive: true });
    });
  }

  /* ── Pointer-driven motion: glow, tilt, chips, magnetics ──── */
  const glow = document.querySelector('[data-glow]');
  const tiltEl = document.querySelector('[data-tilt]');
  const heroVisual = document.querySelector('.hero-visual');
  const chips = Array.from(document.querySelectorAll('[data-depth]'));
  const magnets = Array.from(document.querySelectorAll('.magnetic'));

  const state = {
    gx: -window.innerWidth, gy: -window.innerHeight, tgx: -window.innerWidth, tgy: -window.innerHeight,
    rx: 0, ry: 0, trx: 0, try: 0,
    px: 0, py: 0, tpx: 0, tpy: 0,
  };
  const magnetState = magnets.map(() => ({ x: 0, y: 0, tx: 0, ty: 0 }));
  let rafId = null;

  const applyFrame = () => {
    // cursor glow
    state.gx = lerp(state.gx, state.tgx, 0.07);
    state.gy = lerp(state.gy, state.tgy, 0.07);
    if (glow) glow.style.transform = `translate3d(${state.gx - 320}px, ${state.gy - 320}px, 0)`;

    // devboard tilt
    state.rx = lerp(state.rx, state.trx, 0.09);
    state.ry = lerp(state.ry, state.try, 0.09);
    if (tiltEl) {
      tiltEl.style.setProperty('--rx', `${state.rx.toFixed(3)}deg`);
      tiltEl.style.setProperty('--ry', `${state.ry.toFixed(3)}deg`);
    }

    // floating chips parallax
    state.px = lerp(state.px, state.tpx, 0.08);
    state.py = lerp(state.py, state.tpy, 0.08);
    chips.forEach((chip) => {
      const depth = parseFloat(chip.getAttribute('data-depth') || '12');
      chip.style.setProperty('--px', (state.px * depth).toFixed(2));
      chip.style.setProperty('--py', (state.py * depth).toFixed(2));
    });

    // magnetic buttons
    magnets.forEach((el, i) => {
      const m = magnetState[i];
      m.x = lerp(m.x, m.tx, 0.16);
      m.y = lerp(m.y, m.ty, 0.16);
      el.style.transform = `translate3d(${m.x.toFixed(2)}px, ${m.y.toFixed(2)}px, 0)`;
    });

    if (motionOK()) {
      rafId = requestAnimationFrame(applyFrame);
    } else {
      rafId = null;
      resetPointerFx();
    }
  };

  const startLoop = () => { if (rafId === null && motionOK()) rafId = requestAnimationFrame(applyFrame); };
  const stopLoop = () => { if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; } resetPointerFx(); };

  const resetPointerFx = () => {
    if (tiltEl) { tiltEl.style.setProperty('--rx', '0deg'); tiltEl.style.setProperty('--ry', '0deg'); }
    chips.forEach((chip) => { chip.style.setProperty('--px', '0'); chip.style.setProperty('--py', '0'); });
    magnets.forEach((el) => { el.style.transform = ''; });
    magnetState.forEach((m) => { m.x = m.y = m.tx = m.ty = 0; });
  };

  if (motionOK()) {
    // global pointer position → glow target
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      state.tgx = e.clientX;
      state.tgy = e.clientY;
      startLoop();
    }, { passive: true });

    // hero tilt + chip parallax targets
    if (heroVisual) {
      heroVisual.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const r = heroVisual.getBoundingClientRect();
        const nx = ((e.clientX - r.left) / r.width) * 2 - 1;   // -1 … 1
        const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
        state.try = clamp(nx, -1, 1) * 6.5;
        state.trx = clamp(-ny, -1, 1) * 6.5;
        state.tpx = clamp(nx, -1, 1);
        state.tpy = clamp(ny, -1, 1);
        startLoop();
      }, { passive: true });
      heroVisual.addEventListener('pointerleave', () => {
        state.trx = 0; state.try = 0; state.tpx = 0; state.tpy = 0;
      });
    }

    // magnetic hover targets
    magnets.forEach((el, i) => {
      el.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const r = el.getBoundingClientRect();
        const m = magnetState[i];
        m.tx = (e.clientX - (r.left + r.width / 2)) * 0.22;
        m.ty = (e.clientY - (r.top + r.height / 2)) * 0.28;
        startLoop();
      }, { passive: true });
      el.addEventListener('pointerleave', () => {
        magnetState[i].tx = 0;
        magnetState[i].ty = 0;
      });
    });
  }

  // react to live environment changes
  const onEnvChange = () => { if (motionOK()) startLoop(); else stopLoop(); };
  rmQuery.addEventListener('change', onEnvChange);
  fpQuery.addEventListener('change', onEnvChange);
})();
