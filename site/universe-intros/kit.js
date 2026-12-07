/* MAVI — Universe intro render kit (v2)
 * Small, dependency-free helpers shared by the four scenes: timing curves,
 * seeded randomness, colour, a perspective camera, a cheap cross-browser
 * bloom and DOM typography utilities. Loaded only when an intro plays. */
(() => {
  'use strict';
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  /** Normalised progress of t inside [a, b]. */
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const ease = {
    linear: (x) => x,
    inQuad: (x) => x * x,
    outQuad: (x) => 1 - (1 - x) * (1 - x),
    inCubic: (x) => x * x * x,
    outCubic: (x) => 1 - Math.pow(1 - x, 3),
    inOutCubic: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
    outQuint: (x) => 1 - Math.pow(1 - x, 5),
    inOutQuint: (x) => (x < 0.5 ? 16 * x ** 5 : 1 - Math.pow(-2 * x + 2, 5) / 2),
    outExpo: (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)),
    inExpo: (x) => (x <= 0 ? 0 : Math.pow(2, 10 * x - 10)),
    inOutExpo: (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2),
    outBack: (x, s = 1.70158) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2),
    outElastic: (x) => (x <= 0 ? 0 : x >= 1 ? 1 : Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * (TAU / 3)) + 1),
  };
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

  function rng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  const hexCache = new Map();
  function rgb(hex) {
    if (hexCache.has(hex)) return hexCache.get(hex);
    const v = hex.replace('#', '');
    const f = v.length === 3 ? v.split('').map((c) => c + c).join('') : v;
    const n = parseInt(f, 16);
    const out = [n >> 16, (n >> 8) & 255, n & 255];
    hexCache.set(hex, out);
    return out;
  }
  const rgba = (hex, a = 1) => { const [r, g, b] = rgb(hex); return `rgba(${r},${g},${b},${clamp(a)})`; };
  const mix = (h1, h2, t, a = 1) => {
    const p = rgb(h1); const q = rgb(h2);
    return `rgba(${Math.round(lerp(p[0], q[0], t))},${Math.round(lerp(p[1], q[1], t))},${Math.round(lerp(p[2], q[2], t))},${clamp(a)})`;
  };

  /* ---------------------------------------------------------- 3D camera */
  const v3 = {
    sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
    rotY: (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; },
    rotX: (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c]; },
    rotZ: (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; },
  };

  /** Perspective look-at camera. project() returns screen x/y, the scale of
   * one world unit at that depth, and the view depth (null behind the lens). */
  function camera(eye, target, fovDeg, w, h, cx = w / 2, cy = h / 2) {
    const f = v3.norm(v3.sub(target, eye));
    const r = v3.norm(v3.cross(f, [0, 1, 0]));
    const u = v3.cross(r, f);
    const focal = (h / 2) / Math.tan((fovDeg * Math.PI) / 360);
    return {
      focal,
      project(p, near = 0.05) {
        const d = v3.sub(p, eye);
        const z = v3.dot(d, f);
        if (z < near) return null;
        const k = focal / z;
        return { x: cx + v3.dot(d, r) * k, y: cy - v3.dot(d, u) * k, s: k, z };
      },
    };
  }

  /* -------------------------------------------------------------- bloom */
  /** Cheap glow: progressive down-sampling then additive up-sampling of the
   * frame itself. Works with plain Canvas 2D in every evergreen browser. */
  class Bloom {
    constructor() { this.levels = [2, 4, 8].map(() => document.createElement('canvas')); }
    resize(w, h) {
      this.w = w; this.h = h;
      this.levels.forEach((c, i) => { const k = 2 ** (i + 1) * 2; c.width = Math.max(1, Math.ceil(w / k)); c.height = Math.max(1, Math.ceil(h / k)); });
    }
    apply(ctx, source, strength = 0.8, w = this.w, h = this.h) {
      if (!this.w || strength <= 0) return;
      let prev = source;
      for (const c of this.levels) {
        const x = c.getContext('2d');
        x.globalCompositeOperation = 'copy';
        x.imageSmoothingEnabled = true;
        x.drawImage(prev, 0, 0, c.width, c.height);
        prev = c;
      }
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      ctx.imageSmoothingEnabled = true;
      ctx.globalAlpha = strength * 0.55;
      ctx.drawImage(this.levels[0], 0, 0, source.width, source.height);
      ctx.globalAlpha = strength * 0.7;
      ctx.drawImage(this.levels[2], 0, 0, source.width, source.height);
      ctx.restore();
      void w; void h;
    }
  }

  /* --------------------------------------------------------- typography */
  function el(tag, className, parent, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    if (parent) parent.append(node);
    return node;
  }
  /** Split a string into per-character spans (spaces kept as fixed gaps). */
  function letters(parent, text, className = 'ch') {
    return [...text].map((ch) => {
      const span = el('span', className, parent, ch === ' ' ? ' ' : ch);
      span.setAttribute('aria-hidden', 'true');
      return span;
    });
  }
  /** Deterministic “decode” of a string: characters settle left to right. */
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=<>/\\';
  function scramble(target, progress, seed = 1, glyphs = GLYPHS) {
    let out = '';
    const n = target.length;
    for (let i = 0; i < n; i++) {
      const ch = target[i];
      if (ch === ' ' || progress * (n + 4) >= i + 4) out += ch;
      else if (progress * (n + 4) < i) out += ' ';
      else out += glyphs[Math.floor(hash(i * 7.31 + seed + Math.floor(progress * 40)) * glyphs.length)];
    }
    return out;
  }
  const fmt2 = (n) => String(Math.max(0, Math.floor(n))).padStart(2, '0');

  window.MaviUniverseKit = { TAU, clamp, lerp, seg, ease, smooth, rng, hash, rgb, rgba, mix, v3, camera, Bloom, el, letters, scramble, fmt2 };
})();
