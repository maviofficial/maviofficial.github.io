/* MAVI — Universe intro engine (v2)
 *
 * One controller for every CTF universe. It decides whether an intro should
 * play, covers the page before the first paint, lazy-loads the shared render
 * kit and the scene of the current universe, drives the clock, handles skip /
 * Escape / replay / reduced motion / hidden tabs / back-forward cache, and
 * always gives the page back — even if a scene throws or never loads.
 *
 * Integration (in <head>, after the page stylesheets):
 *   <link rel="stylesheet" href="../universe-intros/engine.css?v=…">
 *   <script src="../universe-intros/engine.js?v=…" data-universe="huntress"></script>
 *
 * Kill switch: set ENABLED to false below (or remove the two tags above).
 * Per-visit switches: ?intro=off  disables, ?intro=replay forces a replay.
 */
(() => {
  'use strict';

  const ENABLED = true;
  const STORAGE_PREFIX = 'mavi.universe-intro.v2.';

  const script = document.currentScript;
  if (!script || !ENABLED) return;

  const BASE = new URL('.', script.src);
  const ASSET_VERSION = new URL(script.src).searchParams.get('v') || '2';
  const root = document.documentElement;
  const params = new URLSearchParams(location.search);
  const reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');

  /* Per-universe identity used before the scene is loaded: the ground colour
   * fills the screen on the first paint so the page never flashes. */
  const UNIVERSES = {
    huntress: { ground: '#050905', label: 'Huntress CTF 2026' },
    htb: { ground: '#0f161f', label: 'Hack The Box' },
    thm: { ground: '#101521', label: 'TryHackMe' },
    nahamcon: { ground: '#151018', label: 'NahamCon' },
  };

  const UI = {
    fr: { skip: 'Passer', skipLong: 'Passer l’introduction', replay: 'Rejouer l’intro', dialog: 'Introduction' },
    en: { skip: 'Skip', skipLong: 'Skip the introduction', replay: 'Replay intro', dialog: 'Introduction' },
    pt: { skip: 'Saltar', skipLong: 'Saltar a introdução', replay: 'Repetir intro', dialog: 'Introdução' },
  };

  const mode = script.dataset.universe || '';
  const isLab = mode === 'lab';
  const key = isLab ? params.get('scene') : mode;
  if (!UNIVERSES[key]) {
    if (isLab) root.classList.add('uintro-lab-index');
    return;
  }
  // lab only: ?poster=1 hides the controls to capture a clean still
  if (isLab && params.get('poster') === '1') root.classList.add('uintro-poster');
  const universe = UNIVERSES[key];
  const storageKey = `${STORAGE_PREFIX}${key}`;

  const storage = {
    seen() { try { return sessionStorage.getItem(storageKey) === '1'; } catch { return false; } },
    mark() { try { sessionStorage.setItem(storageKey, '1'); } catch { /* Storage blocked: the intro still works, it just may replay. */ } },
  };

  const language = () => {
    const fromPage = (root.lang || '').slice(0, 2).toLowerCase();
    if (UI[fromPage]) return fromPage;
    try {
      const saved = localStorage.getItem('mavi-language') || localStorage.getItem('mavi-lang');
      if (UI[saved]) return saved;
    } catch { /* ignore */ }
    return 'fr';
  };

  const freezeAt = isLab && params.has('t') ? Math.max(0, Number(params.get('t')) || 0) : null;
  const forced = isLab || params.get('intro') === 'replay';
  const disabled = params.get('intro') === 'off';
  const shouldPlay = !disabled && (forced || !storage.seen());

  /* ---------------------------------------------------------------- loader */
  const loaded = new Map();
  function loadScript(file) {
    if (loaded.has(file)) return loaded.get(file);
    const promise = new Promise((resolve, reject) => {
      const el = document.createElement('script');
      el.src = new URL(`${file}?v=${ASSET_VERSION}`, BASE).href;
      el.async = false;
      el.onload = () => resolve();
      el.onerror = () => reject(new Error(`load ${file}`));
      document.head.append(el);
    });
    loaded.set(file, promise);
    return promise;
  }
  function loadStyle(file) {
    if (loaded.has(file)) return loaded.get(file);
    const promise = new Promise((resolve) => {
      const el = document.createElement('link');
      el.rel = 'stylesheet';
      el.href = new URL(`${file}?v=${ASSET_VERSION}`, BASE).href;
      el.onload = () => resolve();
      el.onerror = () => resolve(); // the scene still renders on its canvas
      document.head.append(el);
    });
    loaded.set(file, promise);
    return promise;
  }
  function loadScene() {
    return Promise.all([
      loadStyle(`scenes/${key}.css`),
      loadScript('kit.js').then(() => loadScript(`scenes/${key}.js`)),
    ]).then(() => {
      const factory = window.MaviUniverse?.scenes?.[key];
      if (typeof factory !== 'function') throw new Error(`scene ${key} missing`);
      return factory;
    });
  }

  const domReady = new Promise((resolve) => {
    if (document.readyState !== 'loading') resolve();
    else document.addEventListener('DOMContentLoaded', resolve, { once: true });
  });

  const fontsReady = () => {
    if (!document.fonts?.load) return Promise.resolve();
    const wait = Promise.all([
      document.fonts.load('800 64px Barlow'),
      document.fonts.load('600 16px Barlow'),
    ]).catch(() => {});
    return Promise.race([wait, new Promise((r) => setTimeout(r, 700))]);
  };

  /* Registry the scene files write into. */
  window.MaviUniverse = window.MaviUniverse || { scenes: {} };
  window.MaviUniverse.scenes = window.MaviUniverse.scenes || {};

  /* ------------------------------------------------------------ controller */
  class Player {
    constructor() {
      this.state = 'idle';
      this.raf = 0;
      this.clock = 0;
      this.last = 0;
      this.scene = null;
      this.el = null;
      this.inerted = [];
      this.frameTimes = [];
      this.degraded = false;
      this.failsafe = 0;
      this.onKey = (e) => { if (e.key === 'Escape' && this.state === 'playing') { e.preventDefault(); this.finish('escape'); } };
      this.onVisibility = () => {
        if (this.state !== 'playing') return;
        if (document.hidden) { cancelAnimationFrame(this.raf); this.raf = 0; }
        else { this.last = performance.now(); this.loop(); }
      };
      this.onResize = () => this.resize();
      this.onPageShow = (e) => { if (e.persisted && this.state === 'playing') this.finish('restore', true); };
    }

    mount(factory) {
      const lang = language();
      const copy = UI[lang];
      const el = document.createElement('div');
      el.className = 'uintro';
      el.dataset.scene = key;
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-modal', 'true');
      el.setAttribute('aria-label', `${copy.dialog} — ${universe.label}`);
      el.innerHTML = `
        <canvas class="uintro__canvas" aria-hidden="true"></canvas>
        <div class="uintro__ui" aria-hidden="true"></div>
        <p class="uintro__sr" aria-live="polite"></p>
        <button type="button" class="uintro__skip"><span>${copy.skip}</span><kbd>Esc</kbd></button>`;
      el.style.setProperty('--uintro-ground', universe.ground);
      document.body.append(el);
      this.el = el;
      this.canvas = el.querySelector('.uintro__canvas');
      this.ctx = this.canvas.getContext('2d', { alpha: true });
      this.ui = el.querySelector('.uintro__ui');
      this.sr = el.querySelector('.uintro__sr');
      const skip = el.querySelector('.uintro__skip');
      skip.setAttribute('aria-label', copy.skipLong);
      skip.addEventListener('click', () => this.finish('skip'));

      // the lab can force the reduced variant (?reduced=1) to review it without OS settings
      this.reduced = reducedQuery.matches || (isLab && params.get('reduced') === '1');
      this.resize(true);
      this.scene = factory({
        canvas: this.canvas,
        ctx: this.ctx,
        ui: this.ui,
        width: this.width,
        height: this.height,
        lang,
        reduced: this.reduced,
        lowPower: this.lowPower,
        kit: window.MaviUniverseKit,
        announce: (text) => { this.sr.textContent = text; },
      });
      this.duration = this.reduced ? (this.scene.reducedDuration || 1800) : this.scene.duration;
      el.style.setProperty('--uintro-ground', this.scene.ground || universe.ground);
    }

    resize(initial = false) {
      if (!this.canvas) return;
      const w = Math.max(1, innerWidth);
      const h = Math.max(1, innerHeight);
      const small = Math.min(w, h) < 560;
      if (initial) this.lowPower = small || (navigator.hardwareConcurrency || 8) <= 4;
      const cap = this.degraded ? 1 : (this.lowPower ? 1.5 : 2);
      const dpr = Math.min(devicePixelRatio || 1, cap);
      this.width = w; this.height = h; this.dpr = dpr;
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!initial) this.scene?.resize?.(w, h);
    }

    start(factory) {
      try {
        this.mount(factory);
      } catch (error) {
        console.warn('[MAVI universe] scene failed to mount:', error);
        this.release();
        return;
      }
      if (!isLab) storage.mark();
      this.state = 'playing';
      root.classList.remove('uintro-pending');
      root.classList.add('uintro-active');
      this.isolatePage(true);
      document.addEventListener('keydown', this.onKey, true);
      document.addEventListener('visibilitychange', this.onVisibility);
      window.addEventListener('resize', this.onResize, { passive: true });
      window.addEventListener('pageshow', this.onPageShow);
      this.el.querySelector('.uintro__skip').focus({ preventScroll: true });
      this.clock = 0;
      this.last = performance.now();
      Object.assign(stats, { key, frames: 0, worst: 0, started: this.last, ended: 0, reason: '', degraded: false, reduced: this.reduced });
      // Hard stop: whatever happens, the page is handed back.
      this.failsafe = setTimeout(() => this.finish('failsafe', true), this.duration + 2500);
      this.loop();
    }

    loop() {
      if (this.state !== 'playing' || document.hidden) return;
      if (freezeAt !== null) {
        // Lab only: hold one frame of the scene for visual review.
        this.scene.render(Math.min(freezeAt, this.duration), this.reduced);
        clearTimeout(this.failsafe);
        return;
      }
      this.raf = requestAnimationFrame((now) => {
        // Large gaps (tab in background, long GC) are clamped so the scene
        // never jumps; a slow device still progresses in real time.
        const dt = Math.min(250, now - this.last);
        this.last = now;
        this.clock += dt;
        this.watchPerformance(dt);
        stats.frames++;
        stats.worst = Math.max(stats.worst, dt);
        try {
          this.scene.render(Math.min(this.clock, this.duration), this.reduced);
        } catch (error) {
          console.warn('[MAVI universe] scene error, handing the page back:', error);
          this.finish('error', true);
          return;
        }
        if (this.clock >= this.duration) this.finish('end', true);
        else this.loop();
      });
    }

    watchPerformance(dt) {
      if (this.degraded || this.reduced) return;
      this.frameTimes.push(dt);
      if (this.frameTimes.length < 40) return;
      const sorted = this.frameTimes.slice(10).sort((a, b) => a - b);
      const median = sorted[Math.floor(sorted.length / 2)];
      this.frameTimes = [];
      if (median > 24) {
        this.degraded = true;
        this.resize();
        this.scene.degrade?.();
      }
    }

    finish(reason, immediate = false) {
      if (this.state !== 'playing') return;
      this.state = 'leaving';
      Object.assign(stats, { ended: performance.now(), reason, degraded: this.degraded });
      clearTimeout(this.failsafe);
      cancelAnimationFrame(this.raf);
      this.isolatePage(false);
      root.classList.remove('uintro-active');
      const done = () => this.teardown();
      if (immediate || reason === 'restore') { done(); return; }
      this.el.classList.add('is-skipping');
      setTimeout(done, 320);
    }

    teardown() {
      document.removeEventListener('keydown', this.onKey, true);
      document.removeEventListener('visibilitychange', this.onVisibility);
      window.removeEventListener('resize', this.onResize);
      window.removeEventListener('pageshow', this.onPageShow);
      try { this.scene?.dispose?.(); } catch { /* ignore */ }
      this.scene = null;
      if (this.canvas) { this.canvas.width = 1; this.canvas.height = 1; }
      this.el?.remove();
      this.el = this.canvas = this.ctx = this.ui = null;
      this.state = 'idle';
      this.frameTimes = [];
      this.degraded = false;
      const target = document.getElementById('dashboard') || document.querySelector('main');
      if (document.activeElement === document.body || !document.activeElement) target?.focus?.({ preventScroll: true });
      replayButton?.removeAttribute('hidden');
      if (isLab) document.dispatchEvent(new CustomEvent('mavi-universe-intro-end', { detail: { key } }));
    }

    isolatePage(on) {
      if (on) {
        this.inerted = [...document.body.children].filter((node) => node !== this.el && node.tagName !== 'SCRIPT' && !node.inert);
        this.inerted.forEach((node) => { node.inert = true; });
      } else {
        this.inerted.forEach((node) => { node.inert = false; });
        this.inerted = [];
      }
    }

    release() {
      root.classList.remove('uintro-pending', 'uintro-active');
      this.isolatePage(false);
      this.el?.remove();
      this.el = null;
      this.state = 'idle';
    }
  }

  /* Read-only playback figures, handy for QA from the console. */
  const stats = { key, frames: 0, worst: 0, started: 0, ended: 0, reason: '', degraded: false, reduced: false };
  window.MaviUniverse.stats = stats;

  const player = new Player();
  let replayButton = null;

  function play() {
    if (player.state !== 'idle') return;
    replayButton?.setAttribute('hidden', '');
    const giveUp = setTimeout(() => {
      console.warn('[MAVI universe] scene took too long to load; skipping.');
      player.release();
    }, 3500);
    Promise.all([loadScene(), domReady, fontsReady()])
      .then(([factory]) => {
        clearTimeout(giveUp);
        if (player.state !== 'idle') return;
        player.start(factory);
      })
      .catch((error) => {
        clearTimeout(giveUp);
        console.warn('[MAVI universe] intro unavailable:', error);
        player.release();
        replayButton?.removeAttribute('hidden');
      });
  }

  function addReplay() {
    if (isLab) return;
    const copy = UI[language()];
    replayButton = document.createElement('button');
    replayButton.type = 'button';
    replayButton.className = 'uintro-replay';
    replayButton.dataset.scene = key;
    replayButton.setAttribute('aria-label', copy.replay);
    replayButton.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.2 8a4.8 4.8 0 1 0 1.4-3.4" /><path d="M2.6 2.4v3h3" /></svg><span>${copy.replay}</span>`;
    replayButton.addEventListener('click', () => {
      root.classList.add('uintro-pending');
      root.style.setProperty('--uintro-ground', universe.ground);
      play();
    });
    if (player.state !== 'idle' || root.classList.contains('uintro-pending')) replayButton.hidden = true;
    document.body.append(replayButton);
    document.addEventListener('mavi-language-change', () => {
      const next = UI[language()];
      replayButton.setAttribute('aria-label', next.replay);
      replayButton.querySelector('span').textContent = next.replay;
    });
  }

  root.style.setProperty('--uintro-ground', universe.ground);
  if (shouldPlay) {
    root.classList.add('uintro-pending');
    play();
  }
  domReady.then(addReplay);

  window.MaviUniverse.replay = () => replayButton?.click();
})();
