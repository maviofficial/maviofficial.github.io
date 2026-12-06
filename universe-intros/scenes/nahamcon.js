/* MAVI — NahamCon intro: “Intercepted transmission”.
 *
 * A receiver tunes through a noisy band (live waterfall + scope), locks on a
 * burst and intercepts it. The burst breaks into fragments of an original
 * transmission seal while a hex dump hides a message in its bytes. The
 * fragments are put back on a grid in the wrong order, a sliding puzzle solves
 * itself, the signal stabilises, the seal locks and the title is printed.
 * The page appears through a horizontal signal tear. */
(() => {
  'use strict';
  const K = window.MaviUniverseKit;
  const { clamp, lerp, seg, ease, rgba } = K;

  const P = {
    ground: '#151018', surface: '#211622', high: '#251b28', amber: '#fcd34d', text: '#f7eaf2',
    magenta: '#ff4f9a', violet: '#6b3a7a', muted: '#b9a7b6', line: '#3a2a3c',
  };
  const MONO = '"Fira Code", "IBM Plex Mono", ui-monospace, Consolas, monospace';
  const SECRET = 'SIGNAL::NAHAMCON';

  const COPY = {
    fr: {
      brand: 'NAHAMCON', sub: 'CTF · CONVENTION HACKER',
      status: ['RECHERCHE DE FRÉQUENCE', 'SIGNAL INTERCEPTÉ', 'FRAGMENTS CAPTURÉS', 'ASSEMBLAGE', 'RÉSOLUTION', 'SIGNAL STABLE', 'TRANSMISSION DÉCODÉE'],
      hex: 'DUMP · CANAL 7',
      kicker: 'MAVI ARENA · ARCHIVES CTF', title: 'NAHAMCON', tagline: 'Transmission décodée.',
      announce: 'Introduction NahamCon : transmission interceptée.',
    },
    en: {
      brand: 'NAHAMCON', sub: 'CTF · HACKER CONVENTION',
      status: ['SEARCHING THE BAND', 'SIGNAL INTERCEPTED', 'FRAGMENTS CAPTURED', 'REASSEMBLING', 'SOLVING', 'SIGNAL STABLE', 'TRANSMISSION DECODED'],
      hex: 'DUMP · CHANNEL 7',
      kicker: 'MAVI ARENA · CTF ARCHIVES', title: 'NAHAMCON', tagline: 'Transmission decoded.',
      announce: 'NahamCon introduction: intercepted transmission.',
    },
    pt: {
      brand: 'NAHAMCON', sub: 'CTF · CONVENÇÃO HACKER',
      status: ['A PROCURAR A FREQUÊNCIA', 'SINAL INTERCETADO', 'FRAGMENTOS CAPTURADOS', 'A REUNIR', 'A RESOLVER', 'SINAL ESTÁVEL', 'TRANSMISSÃO DESCODIFICADA'],
      hex: 'DUMP · CANAL 7',
      kicker: 'MAVI ARENA · ARQUIVOS CTF', title: 'NAHAMCON', tagline: 'Transmissão descodificada.',
      announce: 'Introdução NahamCon: transmissão intercetada.',
    },
  };

  const T = {
    tune: [0, 750], burst: [650, 1350], shatter: [1300, 1700], scatter: [1300, 2450],
    hex: [1350, 3300], gather: [2350, 2950], solve: [2950, 3750], stable: [3650, 4300],
    title: [4250, 5450], exit: [5400, 6250], end: 6250,
  };
  const COLS = 4; const ROWS = 3;
  // the puzzle: three swaps that put the seal back together
  const SWAPS = [[1, 6], [4, 11], [2, 9]];

  function makeSeal(size) {
    const w = size; const h = Math.round(size * ROWS / COLS);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#2a1b2c'); g.addColorStop(1, '#1a1220');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    // fine grid
    x.strokeStyle = 'rgba(252,211,77,0.06)'; x.lineWidth = 1;
    for (let i = 0; i <= w; i += w / 24) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); }
    for (let j = 0; j <= h; j += w / 24) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); }
    const ox = w * 0.3; const oy = h * 0.52;
    // emitter + radio arcs
    for (let i = 0; i < 5; i++) {
      x.strokeStyle = rgba(P.amber, 0.95 - i * 0.16);
      x.lineWidth = Math.max(1, w * (0.012 - i * 0.0018));
      x.beginPath(); x.arc(ox, oy, w * (0.07 + i * 0.075), -Math.PI * 0.32, Math.PI * 0.32); x.stroke();
      x.beginPath(); x.arc(ox, oy, w * (0.07 + i * 0.075), Math.PI * 0.68, Math.PI * 1.32); x.stroke();
    }
    x.fillStyle = P.amber; x.beginPath(); x.arc(ox, oy, w * 0.022, 0, K.TAU); x.fill();
    // intercepted waveform crossing the seal
    x.strokeStyle = P.magenta; x.lineWidth = Math.max(1.5, w * 0.007);
    x.beginPath();
    for (let i = 0; i <= 200; i++) {
      const u = i / 200; const px = u * w;
      const env = Math.exp(-Math.pow((u - 0.66) / 0.14, 2));
      const py = oy + Math.sin(u * 62) * h * 0.16 * env + Math.sin(u * 9) * h * 0.015;
      i ? x.lineTo(px, py) : x.moveTo(px, py);
    }
    x.stroke();
    // brackets
    x.strokeStyle = P.text; x.lineWidth = Math.max(2, w * 0.012);
    const bx = w * 0.52; const bw = w * 0.36; const by = h * 0.2; const bh = h * 0.64; const arm = w * 0.045;
    x.beginPath(); x.moveTo(bx + arm, by); x.lineTo(bx, by); x.lineTo(bx, by + bh); x.lineTo(bx + arm, by + bh); x.stroke();
    x.beginPath(); x.moveTo(bx + bw - arm, by); x.lineTo(bx + bw, by); x.lineTo(bx + bw, by + bh); x.lineTo(bx + bw - arm, by + bh); x.stroke();
    // crosshair target inside the brackets
    x.strokeStyle = rgba(P.amber, 0.9); x.lineWidth = Math.max(1, w * 0.005);
    const tx = bx + bw * 0.62; const ty = oy;
    x.beginPath(); x.arc(tx, ty, w * 0.05, 0, K.TAU); x.stroke();
    x.beginPath(); x.moveTo(tx - w * 0.08, ty); x.lineTo(tx + w * 0.08, ty); x.moveTo(tx, ty - w * 0.08); x.lineTo(tx, ty + w * 0.08); x.stroke();
    // marks
    x.fillStyle = rgba(P.text, 0.7);
    x.font = `600 ${Math.round(w * 0.028)}px ${MONO}`;
    x.fillText('NC//CTF', w * 0.06, h * 0.12);
    x.fillStyle = rgba(P.amber, 0.8);
    x.fillText('0x4E 0x43', w * 0.06, h * 0.93);
    x.textAlign = 'right';
    x.fillStyle = rgba(P.text, 0.5);
    x.fillText('CH-7 · RX', w * 0.94, h * 0.12);
    x.strokeStyle = rgba(P.amber, 0.55); x.lineWidth = 2;
    x.strokeRect(3, 3, w - 6, h - 6);
    return c;
  }

  function scene({ canvas, ctx, ui, width, height, lang, lowPower, announce }) {
    const copy = COPY[lang] || COPY.fr;
    let W = width, H = height;
    let low = lowPower;
    const rand = K.rng(0x4e41);

    /* ------------------------------------------------- spectrum waterfall */
    const BINS = low ? 120 : 180; const LINES = 110;
    const fall = document.createElement('canvas');
    fall.width = BINS; fall.height = LINES;
    const fctx = fall.getContext('2d');
    const img = fctx.createImageData(BINS, LINES);
    const ramp = (v) => {
      // violet → magenta → amber → white
      v = clamp(v);
      const stops = [[21, 16, 24], [80, 34, 96], [255, 79, 154], [252, 211, 77], [255, 248, 225]];
      const f = v * (stops.length - 1); const i = Math.min(stops.length - 2, Math.floor(f)); const u = f - i;
      return stops[i].map((c, k) => Math.round(lerp(c, stops[i + 1][k], u)));
    };
    let fallClock = 0;
    function pushRow(t) {
      const data = img.data;
      data.copyWithin(BINS * 4, 0, BINS * (LINES - 1) * 4);
      const burst = Math.sin(clamp(seg(t, T.burst[0], T.burst[1])) * Math.PI);
      const calm = ease.inOutCubic(seg(t, T.stable[0], T.stable[1]));
      const tune = seg(t, T.tune[0], T.tune[1]);
      for (let b = 0; b < BINS; b++) {
        const u = b / BINS;
        let v = rand() * 0.32 * (1 - calm * 0.75);
        // a few drifting carriers
        for (const c of [0.18, 0.43, 0.81]) v += 0.35 * Math.exp(-Math.pow((u - c - Math.sin(t * 0.001 + c * 9) * 0.01) / 0.006, 2)) * (1 - calm * 0.6);
        // the target burst at 0.62 with sidebands
        v += burst * (0.9 * Math.exp(-Math.pow((u - 0.62) / 0.02, 2)) + 0.4 * Math.exp(-Math.pow((u - 0.58) / 0.008, 2)) + 0.4 * Math.exp(-Math.pow((u - 0.66) / 0.008, 2)));
        // after the intercept the channel stays locked
        v += (t > T.burst[1] ? 0.55 : 0) * Math.exp(-Math.pow((u - 0.62) / 0.006, 2)) * (0.6 + 0.4 * calm);
        // tuning sweep cursor
        if (tune < 1) v += 0.3 * Math.exp(-Math.pow((u - lerp(0.1, 0.62, ease.inOutCubic(tune))) / 0.004, 2));
        const [r, g, bb] = ramp(v);
        const o = b * 4;
        data[o] = r; data[o + 1] = g; data[o + 2] = bb; data[o + 3] = 255;
      }
    }
    for (let i = 0; i < LINES; i++) pushRow(0);

    /* ----------------------------------------------------------- seal */
    let sealSize = 0; let seal = null;
    function layout() {
      const portrait = H > W;
      const target = Math.round(Math.min(W * (portrait ? 0.84 : 0.4), H * 0.5 * COLS / ROWS));
      if (target !== sealSize) { sealSize = target; seal = makeSeal(sealSize); }
    }
    layout();
    const tiles = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      tiles.push({ id: r * COLS + c, c, r, rot: (rand() - 0.5) * 1.1, sx: rand(), sy: rand(), sc: lerp(0.62, 1.05, rand()), glitch: rand() });
    }
    // starting slot of each tile = the solution with the swaps undone
    // startSlot[id] = slot of tile id before the puzzle is solved
    const startSlot = tiles.map((tl) => tl.id);
    for (let i = SWAPS.length - 1; i >= 0; i--) {
      const [a, b] = SWAPS[i];
      [startSlot[a], startSlot[b]] = [startSlot[b], startSlot[a]];
    }

    /* ------------------------------------------------------------- DOM */
    const root = K.el('div', 'nc', ui);
    const hud = K.el('div', 'nc-hud', root);
    const brand = K.el('div', 'nc-brand', hud);
    K.el('span', 'nc-brand__mark', brand);
    const bt = K.el('span', 'nc-brand__text', brand);
    K.el('strong', '', bt, copy.brand);
    K.el('small', '', bt, copy.sub);
    const rx = K.el('div', 'nc-rx', hud);
    const rxFreq = K.el('strong', '', rx, '432.100');
    K.el('span', '', rx, 'MHz');
    const status = K.el('div', 'nc-status', hud, copy.status[0]);

    const hexBox = K.el('div', 'nc-hex', root);
    K.el('div', 'nc-hex__head', hexBox, copy.hex);
    const hexRows = [];
    for (let r = 0; r < 8; r++) {
      const row = K.el('div', 'nc-hex__row', hexBox);
      K.el('b', '', row, `${(r * 16).toString(16).padStart(4, '0').toUpperCase()}`);
      const bytes = K.el('span', 'nc-hex__bytes', row);
      const cells = [];
      for (let i = 0; i < 8; i++) cells.push(K.el('i', '', bytes, '00'));
      const ascii = K.el('em', '', row, '........');
      hexRows.push({ row, cells, ascii });
    }

    const titleBox = K.el('div', 'nc-title', root);
    const kicker = K.el('p', 'nc-title__kicker', titleBox, copy.kicker);
    const nameWrap = K.el('h2', 'nc-title__name', titleBox);
    const layers = ['is-m', 'is-a', 'is-main'].map((cls) => K.el('span', `nc-title__layer ${cls}`, nameWrap, copy.title));
    layers[0].setAttribute('aria-hidden', 'true'); layers[1].setAttribute('aria-hidden', 'true');
    const tagline = K.el('p', 'nc-title__tagline', titleBox, copy.tagline);
    const meta = K.el('p', 'nc-title__meta', titleBox, (document.querySelector('[data-uintro-meta]')?.textContent || '').trim());
    announce(copy.announce);

    /* --------------------------------------------------------- geometry */
    function sealRect(t) {
      const portrait = H > W;
      const up = ease.inOutCubic(seg(t, T.title[0] - 150, T.title[0] + 500));
      const scale = lerp(1, portrait ? 0.78 : 0.62, up);
      const w = sealSize * scale; const hh = w * ROWS / COLS;
      const cx = W / 2; const cy = lerp(H * (portrait ? 0.44 : 0.47), H * (portrait ? 0.3 : 0.3), up);
      return { x: cx - w / 2, y: cy - hh / 2, w, h: hh, scale };
    }
    function scatterPos(tl) {
      // fragments hang around the frame, clear of the centre
      const ang = tl.sx * K.TAU; const rr = lerp(0.28, 0.44, tl.sy);
      return [W / 2 + Math.cos(ang) * W * rr, H * 0.5 + Math.sin(ang) * H * rr * 0.8];
    }
    function slotRect(rect, slot, gap) {
      const tw = rect.w / COLS; const th = rect.h / ROWS;
      const c = slot % COLS; const r = Math.floor(slot / COLS);
      return [rect.x + c * tw + tw / 2 + (c - 1.5) * gap, rect.y + r * th + th / 2 + (r - 1) * gap];
    }
    function slotAt(tl, t) {
      // follow the sequence of swaps
      let slot = startSlot[tl.id]; let from = slot; let k = 1;
      const per = (T.solve[1] - T.solve[0]) / SWAPS.length;
      for (let i = 0; i < SWAPS.length; i++) {
        const st = T.solve[0] + i * per;
        if (t < st) break;
        const [a, b] = SWAPS[i];
        if (tl.id === a || tl.id === b) {
          const other = tl.id === a ? b : a;
          const otherSlot = slotOfAt(other, i);
          from = slot; slot = otherSlot;
          k = ease.inOutCubic(seg(t, st, st + per * 0.85));
        }
      }
      return { slot, from, k };
    }
    function slotOfAt(id, swapIndex) {
      // slot of tile id before swap number swapIndex
      const s = startSlot.slice();
      for (let i = 0; i < swapIndex; i++) {
        const [a, b] = SWAPS[i];
        [s[a], s[b]] = [s[b], s[a]];
      }
      return s[id];
    }

    /* ------------------------------------------------------------- draw */
    function drawBackground(t) {
      ctx.fillStyle = P.ground;
      ctx.fillRect(0, 0, W, H);
      fctx.putImageData(img, 0, 0);
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.globalAlpha = lerp(0.42, 0.18, ease.inOutCubic(seg(t, T.stable[0], T.title[0] + 300)));
      ctx.drawImage(fall, 0, 0, BINS, LINES, 0, 0, W, H);
      ctx.restore();
      // scanlines + vignette
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);
      const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.2, W / 2, H / 2, Math.max(W, H) * 0.75);
      g.addColorStop(0, 'rgba(21,16,24,0)');
      g.addColorStop(1, 'rgba(21,16,24,0.92)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      // channel marker on the locked frequency
      if (t > T.burst[0]) {
        const x = W * 0.62;
        ctx.strokeStyle = rgba(P.amber, 0.35 * (1 - seg(t, T.title[0], T.title[0] + 400)));
        ctx.setLineDash([3, 6]); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    function drawScope(t) {
      // the scope starts centred, then drops to the bottom as a monitor
      const drop = ease.inOutCubic(seg(t, T.shatter[0], T.shatter[1] + 300));
      const y0 = lerp(H * 0.5, H * 0.88, drop);
      const burst = Math.sin(clamp(seg(t, T.burst[0], T.burst[1])) * Math.PI);
      const calm = ease.inOutCubic(seg(t, T.stable[0], T.stable[1]));
      const flat = ease.inOutCubic(seg(t, T.title[0], T.exit[0]));
      const amp = lerp(H * 0.07, H * 0.03, drop) * (1 + burst * 1.6) * (1 - flat * 0.9);
      const noiseAmt = (1 - calm) * (1 + burst);
      const draw = (color, dx, alpha, lw) => {
        ctx.strokeStyle = rgba(color, alpha);
        ctx.lineWidth = lw;
        ctx.beginPath();
        const step = low ? 6 : 3;
        for (let x = 0; x <= W; x += step) {
          const u = x / W;
          const carrier = Math.sin(u * 40 + t * 0.012) * (0.35 + 0.65 * calm);
          const n = (K.hash(Math.floor(x / step) * 1.7 + Math.floor(t / 33)) - 0.5) * 2 * noiseAmt;
          const env = 0.35 + 0.65 * Math.exp(-Math.pow((u - 0.62) / 0.18, 2));
          const y = y0 + (carrier * 0.7 + n * 0.8) * amp * env;
          x ? ctx.lineTo(x + dx, y) : ctx.moveTo(x + dx, y);
        }
        ctx.stroke();
      };
      const split = (1 - calm) * (2 + burst * 6);
      if (split > 0.3) { draw(P.magenta, -split, 0.45, 1); draw('#58d6ff', split, 0.25, 1); }
      draw(P.amber, 0, 0.95, 1.4);
      // burst flash
      if (burst > 0.6 && t < T.shatter[1]) {
        ctx.fillStyle = rgba(P.amber, (burst - 0.6) * 0.25);
        ctx.fillRect(0, y0 - 2, W, 4);
      }
    }

    function drawTiles(t) {
      if (t < T.shatter[0]) return;
      const rect = sealRect(t);
      const tw = rect.w / COLS; const th = rect.h / ROWS;
      const gap = lerp(10, 0, ease.inOutCubic(seg(t, T.stable[0], T.stable[1])));
      const born = ease.outExpo(seg(t, T.shatter[0], T.shatter[1]));
      const locked = ease.outCubic(seg(t, T.stable[0] + 200, T.stable[1] + 200));
      for (const tl of tiles) {
        const delay = tl.glitch * 120;
        const g = ease.inOutCubic(seg(t, T.gather[0] + delay, T.gather[1] + delay));
        const sp = scatterPos(tl);
        // spawn on the scope line, burst out to the scatter position
        const spawn = [W * 0.62 + (tl.c - 1.5) * 12, H * 0.5];
        let x = lerp(spawn[0], sp[0], born); let y = lerp(spawn[1], sp[1], born);
        const { slot, from, k } = slotAt(tl, t);
        const a = slotRect(rect, from, gap); const b = slotRect(rect, slot, gap);
        const lift = Math.sin(k * Math.PI) * th * 0.35 * (tl.id % 2 ? 1 : -1);
        const sx = lerp(a[0], b[0], k); const sy = lerp(a[1], b[1], k) - lift;
        x = lerp(x, sx, g); y = lerp(y, sy, g);
        const drift = (1 - g) * Math.sin(t * 0.002 + tl.sx * 9) * 6;
        const rot = tl.rot * (1 - g) * born;
        const sc = lerp(tl.sc, 1, g) * lerp(0.2, 1, born);
        ctx.save();
        ctx.translate(x, y + drift);
        ctx.rotate(rot);
        ctx.scale(sc, sc);
        const srcW = seal.width / COLS; const srcH = seal.height / ROWS;
        // glitch slices while the fragments are loose
        const loose = 1 - g;
        const slices = loose > 0.05 && !low ? 3 : 1;
        for (let s = 0; s < slices; s++) {
          const y0 = (s / slices) * th; const hh = th / slices;
          const off = slices > 1 ? (K.hash(tl.id * 13 + s + Math.floor(t / 70)) - 0.5) * 18 * loose : 0;
          ctx.drawImage(seal, tl.c * srcW, tl.r * srcH + (s / slices) * srcH, srcW, srcH / slices, -tw / 2 + off, -th / 2 + y0, tw, hh + 0.5);
        }
        // frame: magenta while wrong, amber when the tile sits in its slot
        const right = slot === tl.id && g >= 1 && k >= 1;
        const frameA = (1 - locked) * (right ? 0.9 : 0.6);
        if (frameA > 0) {
          ctx.strokeStyle = rgba(right ? P.amber : P.magenta, frameA);
          ctx.lineWidth = 1.2;
          ctx.strokeRect(-tw / 2 + 0.5, -th / 2 + 0.5, tw - 1, th - 1);
        }
        // id tag
        if (loose > 0.2) {
          ctx.font = `600 9px ${MONO}`;
          ctx.fillStyle = rgba(P.text, 0.6 * loose);
          ctx.fillText(`#${tl.id.toString(16).toUpperCase().padStart(2, '0')}`, -tw / 2 + 5, -th / 2 - 5);
        }
        ctx.restore();
      }
      // locked seal: glow frame + corner ticks
      if (locked > 0) {
        ctx.save();
        ctx.shadowColor = rgba(P.amber, 0.6 * locked);
        ctx.shadowBlur = 30 * locked;
        ctx.strokeStyle = rgba(P.amber, 0.85 * locked);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(rect.x - 6, rect.y - 6, rect.w + 12, rect.h + 12);
        ctx.restore();
        const flash = 1 - seg(t, T.stable[1], T.stable[1] + 400);
        if (flash > 0 && flash < 1) {
          ctx.fillStyle = rgba(P.amber, 0.18 * flash);
          ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
        }
      }
    }

    /* ------------------------------------------------------------- DOM */
    const secretBytes = [...SECRET].map((ch) => ch.charCodeAt(0));
    function hexFor(r, i, t, resolved) {
      const idx = r * 2 + (i === 2 ? 0 : i === 5 ? 1 : -1);
      if (idx >= 0 && idx < secretBytes.length && (i === 2 || i === 5)) {
        return { v: resolved ? secretBytes[idx] : Math.floor(K.hash(r * 31 + i + Math.floor(t / 90)) * 256), hit: true, ch: SECRET[idx] };
      }
      return { v: Math.floor(K.hash(r * 17 + i * 3 + 0.5) * 256), hit: false };
    }
    function phaseIndex(t) {
      if (t < T.burst[0]) return 0;
      if (t < T.shatter[1]) return 1;
      if (t < T.gather[0]) return 2;
      if (t < T.solve[0]) return 3;
      if (t < T.stable[0]) return 4;
      if (t < T.title[0]) return 5;
      return 6;
    }
    let lastPhase = -1;
    function updateDom(t) {
      const hudIn = ease.outCubic(seg(t, 120, 600));
      hud.style.opacity = (hudIn * (1 - seg(t, T.exit[0], T.exit[0] + 300))).toFixed(3);
      const tune = ease.inOutCubic(seg(t, T.tune[0], T.burst[0]));
      const f = lerp(432.1, 433.92, tune);
      rxFreq.textContent = tune < 1 ? (f + (K.hash(Math.floor(t / 40)) - 0.5) * 0.004).toFixed(3) : '433.920';
      rx.classList.toggle('is-locked', tune >= 1);
      const ph = phaseIndex(t);
      if (ph !== lastPhase) { lastPhase = ph; status.textContent = copy.status[ph]; root.dataset.phase = String(ph); }

      const hexIn = ease.outCubic(seg(t, T.hex[0], T.hex[0] + 300));
      const hexOut = 1 - seg(t, T.stable[1], T.title[0] + 200);
      hexBox.style.opacity = (hexIn * hexOut).toFixed(3);
      hexRows.forEach((hr, r) => {
        const appear = seg(t, T.hex[0] + r * 70, T.hex[0] + r * 70 + 200);
        hr.row.style.opacity = appear.toFixed(3);
        const resolvedAt = T.solve[0] - 300 + r * 110;
        const resolved = t > resolvedAt;
        let ascii = '';
        hr.cells.forEach((cell, i) => {
          const b = hexFor(r, i, t, resolved);
          cell.textContent = b.v.toString(16).toUpperCase().padStart(2, '0');
          cell.classList.toggle('is-hit', b.hit);
          cell.classList.toggle('is-solved', b.hit && resolved);
          ascii += b.hit && resolved ? b.ch : '.';
        });
        hr.ascii.textContent = ascii;
      });

      const ti = seg(t, T.title[0], T.title[1]);
      const out = ease.inCubic(seg(t, T.exit[0], T.exit[1]));
      titleBox.style.opacity = ti > 0 ? (1 - out).toFixed(3) : '0';
      titleBox.style.setProperty('--nc-skew', `${(out * -14).toFixed(2)}deg`);
      kicker.style.opacity = ease.outCubic(seg(t, T.title[0] + 200, T.title[0] + 550)).toFixed(3);
      const print = ease.outExpo(seg(t, T.title[0] + 100, T.title[0] + 900));
      const jitter = (1 - print) * 22;
      const glitch = K.hash(Math.floor(t / 50)) > 0.7 && print < 0.95;
      // the italic overhangs its box: never clip it once printed, and leave room above/below/left while printing
      layers[2].style.clipPath = print >= 0.999 ? 'none' : `inset(-25% ${((1 - print) * 100).toFixed(1)}% -25% -12%)`;
      layers[0].style.transform = `translate(${(-jitter - 2 * (1 - print)).toFixed(1)}px, ${glitch ? 3 : 0}px)`;
      layers[1].style.transform = `translate(${(jitter * 0.7).toFixed(1)}px, ${glitch ? -2 : 0}px)`;
      layers[0].style.opacity = layers[1].style.opacity = (Math.min(1, print * 3) * (0.35 + 0.65 * (1 - print))).toFixed(3);
      const tg = ease.outCubic(seg(t, T.title[0] + 650, T.title[0] + 1050));
      tagline.style.opacity = tg.toFixed(3);
      tagline.style.transform = `translateY(${(1 - tg) * 8}px)`;
      meta.style.opacity = (ease.outCubic(seg(t, T.title[0] + 800, T.title[0] + 1150)) * 0.9).toFixed(3);
      // place the title under the seal
      const rect = sealRect(t);
      titleBox.style.top = `${Math.round(rect.y + rect.h + Math.min(H * 0.05, 44))}px`;
    }

    /* ----------------------------------------------------------- frame */
    let lastT = -1;
    function frame(t) {
      if (t < lastT) { fallClock = 0; }
      const rows = lastT < 0 ? 0 : Math.min(8, Math.floor((t - fallClock) / 16));
      for (let i = 0; i < rows; i++) pushRow(fallClock + i * 16);
      if (rows > 0) fallClock += rows * 16;
      if (lastT < 0) fallClock = t;
      lastT = t;

      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, W, H);
      drawBackground(t);
      drawScope(t);
      drawTiles(t);

      // exit: the signal tears in horizontal bands, revealing the page
      const ex = seg(t, T.exit[0], T.exit[1]);
      if (ex > 0) {
        let y = 0; let i = 0;
        while (y < H) {
          const bh = Math.max(14, Math.round(lerp(18, 90, K.hash(i * 3.7 + 1))));
          const delay = K.hash(i * 5.1 + 2) * 0.45;
          const k = ease.inOutCubic(clamp((ex - delay) / 0.5));
          const dir = K.hash(i * 9.3) > 0.5 ? 1 : -1;
          if (k > 0) {
            const w = k * W;
            const x0 = dir > 0 ? 0 : W - w;
            ctx.globalCompositeOperation = 'destination-out';
            ctx.fillRect(x0, y, w, bh + 1);
            ctx.globalCompositeOperation = 'source-over';
            if (k < 1) {
              const edge = dir > 0 ? w : W - w;
              ctx.fillStyle = rgba(i % 2 ? P.magenta : P.amber, 0.9 * (1 - k));
              ctx.fillRect(edge - 1, y, 2, bh);
            }
          }
          y += bh; i++;
        }
      }
      updateDom(t);
    }

    return {
      duration: T.end,
      reducedDuration: 2000,
      ground: P.ground,
      render(t, reduced) {
        if (reduced) {
          frame(T.title[1]);
          const a = Math.min(seg(t, 0, 250), 1 - seg(t, 1700, 2000));
          canvas.style.opacity = a.toFixed(3);
          root.style.opacity = a.toFixed(3);
          return;
        }
        frame(t);
      },
      resize(w, hh) { W = w; H = hh; layout(); },
      degrade() { low = true; },
      dispose() { root.remove(); fall.width = fall.height = 1; if (seal) { seal.width = seal.height = 1; } },
    };
  }

  window.MaviUniverse.scenes.nahamcon = scene;
})();
