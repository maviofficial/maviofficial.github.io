/* MAVI — Huntress CTF 2026 intro: “The hunt begins”.
 *
 * A telemetry terrain seen through a slowly dollying camera. Sensors wake,
 * the topology links up, a detection sweep crosses the estate and flags what
 * it touches, triage drops the false positives, the remaining events are
 * correlated into an ATT&CK chain, the last hop is isolated under a reticle,
 * an aperture closes on it and re-opens on the archive. */
(() => {
  'use strict';
  const K = window.MaviUniverseKit;
  const { clamp, lerp, seg, ease, rgba, mix } = K;

  const P = {
    ground: '#050905', deep: '#070b08', green: '#76ff03', bright: '#c7ffa1', mint: '#cdf2b5',
    line: '#263a2a', text: '#f2f6ef', muted: '#9cab9b', alert: '#ffb000',
  };
  const MONO = '"IBM Plex Mono", "Fira Code", ui-monospace, Consolas, monospace';

  const COPY = {
    fr: {
      brand: 'HUNTRESS', sub: 'TRAQUE DE MENACES',
      status: ['CAPTEURS EN LIGNE', 'CARTOGRAPHIE DU PARC', 'BALAYAGE DE LA TÉLÉMÉTRIE', 'TRIAGE DES ALERTES', 'CORRÉLATION DE LA CHAÎNE', 'SIGNAL ISOLÉ', 'ARCHIVE OUVERTE'],
      log: 'JOURNAL EDR', triage: 'FAUX POSITIF', isolated: 'SIGNAL ISOLÉ',
      kicker: 'MAVI ARENA · ARCHIVES', title: 'HUNTRESS', year: 'CTF 2026', tagline: 'La traque commence.',
      solves: 'validations', rankLabel: 'rang', announce: 'Introduction Huntress CTF 2026 : la traque commence.',
    },
    en: {
      brand: 'HUNTRESS', sub: 'THREAT HUNTING',
      status: ['SENSORS ONLINE', 'MAPPING THE ESTATE', 'SWEEPING TELEMETRY', 'TRIAGING ALERTS', 'CORRELATING THE CHAIN', 'SIGNAL ISOLATED', 'ARCHIVE OPEN'],
      log: 'EDR TIMELINE', triage: 'FALSE POSITIVE', isolated: 'SIGNAL ISOLATED',
      kicker: 'MAVI ARENA · ARCHIVES', title: 'HUNTRESS', year: 'CTF 2026', tagline: 'The hunt begins.',
      solves: 'solves', rankLabel: 'rank', announce: 'Huntress CTF 2026 introduction: the hunt begins.',
    },
    pt: {
      brand: 'HUNTRESS', sub: 'CAÇA A AMEAÇAS',
      status: ['SENSORES ONLINE', 'MAPEAR O PARQUE', 'VARRER A TELEMETRIA', 'TRIAGEM DOS ALERTAS', 'CORRELACIONAR A CADEIA', 'SINAL ISOLADO', 'ARQUIVO ABERTO'],
      log: 'LINHA DO TEMPO EDR', triage: 'FALSO POSITIVO', isolated: 'SINAL ISOLADO',
      kicker: 'MAVI ARENA · ARQUIVOS', title: 'HUNTRESS', year: 'CTF 2026', tagline: 'A caça começa.',
      solves: 'validações', rankLabel: 'posição', announce: 'Introdução Huntress CTF 2026: a caça começa.',
    },
  };

  /* The chain follows MITRE ATT&CK tactics with a representative technique;
   * the telemetry lines are illustrative, not captured data. */
  const CHAIN = [
    { at: [-7, 5], id: 'T1566', tactic: 'INITIAL ACCESS', log: ['MAIL', 'invoice.docm opened · macro enabled'] },
    { at: [-3, 8.5], id: 'T1059', tactic: 'EXECUTION', log: ['PROC', 'winword.exe ▸ powershell.exe -nop -enc …'] },
    { at: [2.5, 11.5], id: 'T1547', tactic: 'PERSISTENCE', log: ['REG', 'HKCU\\…\\Run\\Updater = svc.exe'] },
    { at: [6.5, 15], id: 'T1068', tactic: 'PRIVILEGE ESC.', log: ['PROC', 'svc.exe · token elevated to SYSTEM'] },
    { at: [2, 19], id: 'T1071', tactic: 'COMMAND & CONTROL', log: ['NET', ':443 beacon · 60 s · jitter 12 %'] },
    { at: [-3.5, 23], id: 'T1041', tactic: 'EXFILTRATION', log: ['NET', 'outbound burst · same channel'] },
  ];
  const DECOYS = [[9, 7.5], [-10, 13], [10, 20.5]];

  const T = {
    wake: [0, 650], field: [120, 1050], nodes: [420, 1450], edges: [600, 1750],
    sweep: [1450, 2950], triage: [3000, 3350], chain: [2950, 3850],
    isolate: [3750, 4550], push: [3650, 4700], close: [4300, 4760], swap: 4760,
    open: [4800, 5450], title: [4880, 5750], exit: [5650, 6350], end: 6350,
  };
  const SWEEP_Z = [-2, 27];

  const height = (x, z) => 0.55 * Math.sin(x * 0.33 + z * 0.12) + 0.4 * Math.cos(z * 0.27 - x * 0.11);

  function readStats() {
    const text = (id) => (document.getElementById(id)?.textContent || '').trim();
    const solved = text('solves').split('·')[0].trim();
    const score = text('score');
    const rank = text('rank');
    const ok = (v) => /\d/.test(v) && !/[—–-]{1,}$/.test(v);
    return ok(solved) && ok(score) ? { solved, score, rank: ok(rank) ? rank : '' } : null;
  }

  function scene({ canvas, ctx, ui, width, height: viewH, lang, reduced, lowPower, announce }) {
    const copy = COPY[lang] || COPY.fr;
    let W = width, H = viewH;
    let low = lowPower;
    const bloom = new K.Bloom();
    bloom.resize(canvas.width, canvas.height);
    const random = K.rng(0x2026);

    /* ---------------------------------------------------------- world */
    const nodes = [];
    const place = (x, z, kind, extra = {}) => { const n = { x, z, y: height(x, z) + 0.18, kind, ...extra }; nodes.push(n); return n; };
    const chain = CHAIN.map((c, i) => place(c.at[0], c.at[1], 'chain', { index: i, info: c }));
    const decoys = DECOYS.map(([x, z]) => place(x, z, 'decoy'));
    const target = low ? 58 : 96;
    let guard = 0;
    while (nodes.length < target && guard++ < 6000) {
      const x = lerp(-15, 15, random());
      const z = lerp(0, 30, random());
      if (nodes.some((n) => Math.hypot(n.x - x, n.z - z) < 1.75)) continue;
      place(x, z, 'host');
    }
    nodes.forEach((n, i) => {
      n.i = i;
      n.born = lerp(T.nodes[0], T.nodes[1], clamp(Math.hypot(n.x, n.z - 10) / 19)) + random() * 120;
      n.passAt = lerp(T.sweep[0], T.sweep[1], (n.z - SWEEP_Z[0]) / (SWEEP_Z[1] - SWEEP_Z[0]));
      n.phase = random() * K.TAU;
    });
    const edges = [];
    const seen = new Set();
    nodes.forEach((a) => {
      const near = nodes.filter((b) => b !== a).sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z)).slice(0, 2);
      near.forEach((b) => {
        const id = a.i < b.i ? `${a.i}-${b.i}` : `${b.i}-${a.i}`;
        if (seen.has(id) || Math.hypot(a.x - b.x, a.z - b.z) > 6.5) return;
        seen.add(id);
        edges.push({ a, b, at: Math.max(a.born, b.born) + 80 + random() * 260 });
      });
    });
    const signal = chain[chain.length - 1];

    /* ------------------------------------------------------------- DOM */
    const root = K.el('div', 'hx', ui);
    const hud = K.el('div', 'hx-hud', root);
    const brand = K.el('div', 'hx-brand', hud);
    K.el('span', 'hx-brand__mark', brand);
    const brandText = K.el('span', 'hx-brand__text', brand);
    K.el('strong', '', brandText, copy.brand);
    K.el('small', '', brandText, copy.sub);
    const status = K.el('div', 'hx-status', hud);
    const statusDot = K.el('i', '', status);
    const statusText = K.el('span', '', status, copy.status[0]);
    void statusDot;
    const phaseCount = K.el('div', 'hx-phase', hud, '01 / 07');

    const log = K.el('div', 'hx-log', root);
    K.el('div', 'hx-log__head', log, copy.log);
    const logRows = CHAIN.map((c) => {
      const row = K.el('div', 'hx-log__row', log);
      K.el('b', '', row, c.log[0]);
      K.el('span', '', row, c.log[1]);
      K.el('em', '', row, c.id);
      return row;
    });

    const titleBox = K.el('div', 'hx-title', root);
    const kicker = K.el('p', 'hx-title__kicker', titleBox, copy.kicker);
    const h = K.el('h2', 'hx-title__name', titleBox);
    const titleLetters = K.letters(h, copy.title);
    const year = K.el('p', 'hx-title__year', titleBox);
    const yearLetters = K.letters(year, copy.year);
    const tagline = K.el('p', 'hx-title__tagline', titleBox, copy.tagline);
    const stats = K.el('p', 'hx-title__stats', titleBox);
    let statsRead = false;
    announce(copy.announce);

    /* ---------------------------------------------------------- camera */
    function cameraAt(t) {
      const drift = ease.outCubic(seg(t, 0, 3700));
      const eye0 = [Math.sin(t * 0.00028) * 1.6 - 1, 13.5 - 2.2 * drift, -8.5 + 4 * drift];
      const tgt0 = [0.6 * Math.sin(t * 0.0002) - 0.5, 0, 13.5 + 0.8 * drift];
      const p = ease.inOutCubic(seg(t, T.push[0], T.push[1]));
      const eye = [lerp(eye0[0], signal.x + 0.8, p), lerp(eye0[1], signal.y + 3.1, p), lerp(eye0[2], signal.z - 5.2, p)];
      const tgt = [lerp(tgt0[0], signal.x, p), lerp(tgt0[1], signal.y, p), lerp(tgt0[2], signal.z, p)];
      const portrait = H > W;
      const fov = (portrait ? 74 : 54) - 10 * p;
      return K.camera(eye, tgt, fov, W, H, W / 2, H * (portrait ? 0.5 : 0.52));
    }

    /* ------------------------------------------------------------ draw */
    function fog(z) { return clamp(1 - (z - 4) / 34, 0.08, 1); }

    function drawField(t, cam) {
      const reveal = seg(t, T.field[0], T.field[1]);
      if (reveal <= 0) return;
      const wave = lerp(-3, 36, ease.outCubic(reveal));
      const step = low ? 2 : 1;
      const isolate = ease.inOutCubic(seg(t, T.isolate[0], T.isolate[1]));
      ctx.fillStyle = P.green;
      for (let z = -2; z <= 34; z += step) {
        if (z > wave) break;
        const edge = clamp((wave - z) / 3);
        for (let x = -18; x <= 18; x += step) {
          const p = cam.project([x, height(x, z), z]);
          if (!p || p.x < -10 || p.x > W + 10 || p.y < -10 || p.y > H + 10) continue;
          const a = 0.16 * fog(p.z) * edge * (1 - 0.6 * isolate);
          if (a < 0.01) continue;
          const s = clamp(p.s * 0.045, 0.6, 2.2);
          ctx.globalAlpha = a;
          ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
        }
      }
      ctx.globalAlpha = 1;
    }

    function drawSweep(t, cam) {
      const k = seg(t, T.sweep[0], T.sweep[1]);
      if (k <= 0 || k >= 1) return;
      const z0 = lerp(SWEEP_Z[0], SWEEP_Z[1], k);
      const fade = Math.sin(k * Math.PI);
      for (let trail = 0; trail < (low ? 5 : 10); trail++) {
        const z = z0 - trail * 0.42;
        ctx.beginPath();
        let started = false;
        for (let x = -17; x <= 17; x += 0.85) {
          const p = cam.project([x, height(x, z) + 0.05, z]);
          if (!p) { started = false; continue; }
          if (!started) { ctx.moveTo(p.x, p.y); started = true; } else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = trail === 0 ? rgba(P.bright, 0.9 * fade) : rgba(P.green, 0.32 * fade * (1 - trail / 10));
        ctx.lineWidth = trail === 0 ? 1.6 : 1;
        ctx.stroke();
      }
    }

    function nodeState(n, t) {
      const born = ease.outBack(seg(t, n.born, n.born + 380), 2.2);
      const pass = t - n.passAt;
      const flagged = (n.kind === 'chain' || n.kind === 'decoy') && pass > 60;
      const cleared = n.kind === 'decoy' && t > T.triage[0] + 140;
      return { born, pass, flagged: flagged && !cleared, cleared, decoyFade: n.kind === 'decoy' ? seg(t, T.triage[0], T.triage[1]) : 0 };
    }

    function drawNetwork(t, cam) {
      const isolate = ease.inOutCubic(seg(t, T.isolate[0], T.isolate[1]));
      const proj = nodes.map((n) => cam.project([n.x, n.y, n.z]));
      // links
      ctx.lineWidth = 1;
      for (const e of edges) {
        const k = ease.outCubic(seg(t, e.at, e.at + 420));
        if (k <= 0) continue;
        const pa = proj[e.a.i]; const pb = proj[e.b.i];
        if (!pa || !pb) continue;
        const a = 0.2 * fog((pa.z + pb.z) / 2) * (1 - 0.75 * isolate);
        ctx.strokeStyle = rgba(P.green, a);
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(lerp(pa.x, pb.x, k), lerp(pa.y, pb.y, k));
        ctx.stroke();
        // traffic: one packet per link while the estate is being mapped
        if (k >= 1 && !low && t < T.isolate[0]) {
          const q = ((t * 0.0006 + e.a.phase) % 1);
          ctx.fillStyle = rgba(P.bright, a * 2.2);
          ctx.fillRect(lerp(pa.x, pb.x, q) - 0.8, lerp(pa.y, pb.y, q) - 0.8, 1.6, 1.6);
        }
      }
      // hosts
      for (const n of nodes) {
        const p = proj[n.i];
        if (!p) continue;
        const s = nodeState(n, t);
        if (s.born <= 0) continue;
        const f = fog(p.z);
        const r = clamp(p.s * 0.085, 1, 4.4) * s.born;
        const isChain = n.kind === 'chain';
        let color = P.green;
        let alpha = 0.75 * f;
        if (s.flagged) color = P.alert;
        if (n.kind === 'decoy' && s.cleared) { color = P.green; alpha *= 1 - 0.5 * s.decoyFade; }
        if (!isChain) alpha *= 1 - 0.8 * isolate;
        if (n === signal && t > T.isolate[0]) color = P.bright;
        // flagged hosts raise a light column: depth cue + where to look
        if (s.flagged || (isChain && t > T.chain[0])) {
          const top = cam.project([n.x, n.y + 2.2, n.z]);
          if (top) {
            const g = ctx.createLinearGradient(p.x, p.y, top.x, top.y);
            g.addColorStop(0, rgba(color, 0.55 * f * (isChain ? 1 : 1 - isolate)));
            g.addColorStop(1, rgba(color, 0));
            ctx.strokeStyle = g;
            ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(top.x, top.y); ctx.stroke();
          }
        }
        ctx.fillStyle = rgba(color, alpha);
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, K.TAU);
        ctx.fill();
        // sweep ping
        if (s.pass > 0 && s.pass < 650) {
          const q = s.pass / 650;
          ctx.strokeStyle = rgba(s.flagged ? P.alert : P.bright, (1 - q) * 0.7 * f);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r + q * clamp(p.s * 0.9, 8, 34), 0, K.TAU);
          ctx.stroke();
        }
        // flagged halo + triage
        if (s.flagged || (n.kind === 'decoy' && s.decoyFade > 0 && s.decoyFade < 1)) {
          const pulse = 0.5 + 0.5 * Math.sin(t * 0.012 + n.phase);
          ctx.strokeStyle = rgba(P.alert, (0.35 + 0.35 * pulse) * f * (1 - (n.kind === 'decoy' ? s.decoyFade : 0)) * (isChain ? 1 : 1 - isolate));
          ctx.lineWidth = 1;
          const d = r + 5 + pulse * 2;
          ctx.strokeRect(p.x - d, p.y - d, d * 2, d * 2);
        }
        if (n.kind === 'decoy' && s.decoyFade > 0 && s.decoyFade < 1) {
          ctx.font = `500 9px ${MONO}`;
          ctx.fillStyle = rgba(P.muted, Math.sin(s.decoyFade * Math.PI) * f);
          ctx.textAlign = 'left';
          ctx.fillText(copy.triage, p.x + r + 10, p.y + 3);
        }
      }
      return proj;
    }

    function drawChain(t, proj) {
      const total = chain.length - 1;
      const k = seg(t, T.chain[0], T.chain[1]) * total;
      if (k <= 0) return;
      const isolate = ease.inOutCubic(seg(t, T.isolate[0], T.isolate[1]));
      ctx.lineCap = 'round';
      for (let i = 0; i < total; i++) {
        const local = clamp(k - i);
        if (local <= 0) break;
        const a = proj[chain[i].i]; const b = proj[chain[i + 1].i];
        if (!a || !b) continue;
        const e = ease.outCubic(local);
        const x = lerp(a.x, b.x, e); const y = lerp(a.y, b.y, e);
        ctx.strokeStyle = mix(P.alert, P.bright, isolate, 0.9);
        ctx.lineWidth = 1.6;
        ctx.setLineDash([]);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(x, y); ctx.stroke();
        // comet head
        if (local < 1) {
          ctx.fillStyle = rgba(P.bright, 1);
          ctx.beginPath(); ctx.arc(x, y, 2.4, 0, K.TAU); ctx.fill();
        }
      }
      // ATT&CK tags
      ctx.textAlign = 'left';
      chain.forEach((n, i) => {
        const a = clamp(k - i + 1) * (n === signal ? 1 : 1 - 0.65 * isolate);
        const p = proj[n.i];
        if (!p || a <= 0) return;
        const size = W < 640 ? 8 : 9.5;
        ctx.font = `600 ${size}px ${MONO}`;
        ctx.fillStyle = rgba(n === signal && isolate > 0 ? P.bright : P.alert, a);
        ctx.fillText(n.info.id, p.x + 12, p.y - 6);
        ctx.font = `500 ${size - 0.5}px ${MONO}`;
        ctx.fillStyle = rgba(P.text, 0.62 * a);
        ctx.fillText(n.info.tactic, p.x + 12, p.y + 6);
      });
    }

    function drawReticle(t, proj) {
      const k = seg(t, T.isolate[0] + 100, T.isolate[1]);
      if (k <= 0) return null;
      const p = proj[signal.i];
      if (!p) return null;
      const e = ease.outExpo(k);
      const d = lerp(Math.max(W, H) * 0.32, 22, e);
      const rot = (1 - e) * Math.PI * 0.25;
      const a = clamp(k * 3) * (1 - seg(t, T.close[1] - 60, T.close[1]));
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(rot);
      ctx.strokeStyle = rgba(P.bright, a);
      ctx.lineWidth = 1.4;
      const arm = 9;
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        ctx.beginPath();
        ctx.moveTo(sx * d, sy * (d - arm)); ctx.lineTo(sx * d, sy * d); ctx.lineTo(sx * (d - arm), sy * d);
        ctx.stroke();
      }
      ctx.restore();
      // crosshair rails to the frame edges
      ctx.strokeStyle = rgba(P.green, 0.28 * a);
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 5]);
      ctx.beginPath();
      ctx.moveTo(0, p.y); ctx.lineTo(p.x - d - 8, p.y);
      ctx.moveTo(p.x + d + 8, p.y); ctx.lineTo(W, p.y);
      ctx.moveTo(p.x, 0); ctx.lineTo(p.x, p.y - d - 8);
      ctx.moveTo(p.x, p.y + d + 8); ctx.lineTo(p.x, H);
      ctx.stroke();
      ctx.setLineDash([]);
      if (e > 0.6) {
        ctx.font = `600 9.5px ${MONO}`;
        ctx.fillStyle = rgba(P.bright, a * (e - 0.6) / 0.4);
        ctx.textAlign = 'left';
        ctx.fillText(`${copy.isolated} · ${signal.info.id}`, p.x + d + 12, p.y - d - 4);
      }
      return p;
    }

    /* Aperture: a seven-blade iris drawn as an even-odd hole plus blade seams. */
    function drawAperture(cx, cy, radius, rot, alpha = 1) {
      const blades = 7;
      const pts = [];
      for (let i = 0; i < blades; i++) {
        const a = rot + (i / blades) * K.TAU;
        pts.push([cx + Math.cos(a) * radius, cy + Math.sin(a) * radius]);
      }
      ctx.save();
      ctx.beginPath();
      ctx.rect(-10, -10, W + 20, H + 20);
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = blades - 1; i >= 0; i--) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
      const g = ctx.createRadialGradient(cx, cy, radius, cx, cy, radius + Math.max(W, H));
      g.addColorStop(0, rgba('#0b130c', alpha));
      g.addColorStop(0.25, rgba(P.deep, alpha));
      g.addColorStop(1, rgba(P.ground, alpha));
      ctx.fillStyle = g;
      ctx.fill('evenodd');
      const reach = Math.hypot(W, H);
      ctx.lineWidth = 1;
      for (let i = 0; i < blades; i++) {
        const a = pts[i]; const b = pts[(i + 1) % blades];
        const dx = b[0] - a[0]; const dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1;
        ctx.strokeStyle = rgba(P.green, 0.22 * alpha);
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(a[0] + (dx / l) * reach, a[1] + (dy / l) * reach); ctx.stroke();
      }
      ctx.strokeStyle = rgba(P.bright, 0.75 * alpha);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }

    function drawArchive(t, cx, cy) {
      ctx.fillStyle = P.ground;
      ctx.fillRect(0, 0, W, H);
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.7);
      g.addColorStop(0, 'rgba(118,255,3,0.10)');
      g.addColorStop(0.45, 'rgba(118,255,3,0.025)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      // vault rings with day ticks: 31 event days around the archive
      const base = Math.min(W, H);
      const spin = t * 0.00004;
      for (let ring = 0; ring < 4; ring++) {
        const r = base * (0.2 + ring * 0.085);
        ctx.strokeStyle = rgba(P.green, 0.06 + 0.03 * (3 - ring));
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, K.TAU); ctx.stroke();
        if (ring === 1 || ring === 3) {
          const ticks = ring === 1 ? 31 : 62;
          for (let i = 0; i < ticks; i++) {
            const a = (i / ticks) * K.TAU + spin * (ring === 1 ? 1 : -0.6);
            const len = ring === 1 && i % 5 === 0 ? 9 : 4;
            ctx.strokeStyle = rgba(ring === 1 ? P.green : P.muted, ring === 1 ? 0.35 : 0.14);
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
            ctx.lineTo(cx + Math.cos(a) * (r + len), cy + Math.sin(a) * (r + len));
            ctx.stroke();
          }
        }
      }
    }

    /* ------------------------------------------------------------ DOM */
    function phaseIndex(t) {
      if (t < T.nodes[1]) return 0;
      if (t < T.sweep[0]) return 1;
      if (t < T.triage[0]) return 2;
      if (t < T.chain[0] + 300) return 3;
      if (t < T.isolate[0] + 200) return 4;
      if (t < T.swap) return 5;
      return 6;
    }
    let lastPhase = -1;
    function updateDom(t) {
      const hudIn = ease.outCubic(seg(t, 150, 650));
      const hudOut = 1 - seg(t, T.close[0], T.close[1]);
      hud.style.opacity = (hudIn * hudOut).toFixed(3);
      hud.style.transform = `translateY(${(1 - hudIn) * -8}px)`;
      const ph = phaseIndex(t);
      if (ph !== lastPhase) {
        lastPhase = ph;
        statusText.textContent = copy.status[ph];
        phaseCount.textContent = `${K.fmt2(ph + 1)} / 07`;
        root.dataset.phase = String(ph);
      }
      // telemetry rows land as the sweep reaches each host of the chain
      const logOut = 1 - seg(t, T.isolate[0], T.close[0]);
      log.style.opacity = (seg(t, T.sweep[0], T.sweep[0] + 250) * logOut).toFixed(3);
      logRows.forEach((row, i) => {
        const at = chain[i].passAt + 80;
        const k = ease.outCubic(seg(t, at, at + 320));
        row.style.opacity = k.toFixed(3);
        row.style.transform = `translateX(${(1 - k) * -10}px)`;
        row.classList.toggle('is-linked', t > T.chain[0] + (i / (chain.length - 1)) * (T.chain[1] - T.chain[0]));
      });
      // title
      const ti = seg(t, T.title[0], T.title[1]);
      const out = ease.inCubic(seg(t, T.exit[0], T.exit[1]));
      titleBox.style.opacity = ti > 0 ? (1 - out).toFixed(3) : '0';
      titleBox.style.transform = `translate(-50%, -50%) scale(${1 + out * 0.08})`;
      kicker.style.opacity = ease.outCubic(seg(t, T.title[0], T.title[0] + 400)).toFixed(3);
      const mid = (titleLetters.length - 1) / 2;
      titleLetters.forEach((span, i) => {
        const start = T.title[0] + 60 + Math.abs(i - mid) * 55;
        const k = ease.outExpo(seg(t, start, start + 760));
        span.style.opacity = k.toFixed(3);
        span.style.transform = `translateX(${(1 - k) * (i - mid) * 26}px)`;
        span.style.filter = k < 0.99 ? `blur(${((1 - k) * 10).toFixed(1)}px)` : 'none';
      });
      yearLetters.forEach((span, i) => {
        const start = T.title[0] + 420 + i * 38;
        const k = ease.outCubic(seg(t, start, start + 420));
        span.style.opacity = k.toFixed(3);
        span.style.transform = `translateY(${(1 - k) * 10}px)`;
      });
      const tg = ease.outCubic(seg(t, T.title[0] + 650, T.title[0] + 1100));
      tagline.style.opacity = tg.toFixed(3);
      tagline.style.transform = `translateY(${(1 - tg) * 8}px)`;
      if (!statsRead && t > T.title[0]) {
        statsRead = true;
        const s = readStats();
        if (s) stats.textContent = `${s.solved} ${copy.solves} · ${s.score} pts${s.rank ? ` · ${copy.rankLabel} ${s.rank}` : ''}`;
      }
      stats.style.opacity = (ease.outCubic(seg(t, T.title[0] + 800, T.title[0] + 1200)) * 0.9).toFixed(3);
    }

    /* ---------------------------------------------------------- frame */
    let apertureCenter = [W / 2, H / 2];
    function render(t) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, W, H);
      const cam = cameraAt(Math.min(t, T.swap));
      if (t < T.swap) {
        ctx.fillStyle = P.ground;
        ctx.fillRect(0, 0, W, H);
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, 'rgba(118,255,3,0.035)');
        sky.addColorStop(0.5, 'rgba(0,0,0,0)');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);
        // power-on line
        const wake = seg(t, T.wake[0], T.wake[1]);
        if (wake < 1) {
          const wl = ease.outExpo(wake) * W * 0.5;
          ctx.fillStyle = rgba(P.bright, 0.7 * (1 - wake));
          ctx.fillRect(W / 2 - wl, H * 0.52 - 0.5, wl * 2, 1);
        }
        drawField(t, cam);
        drawSweep(t, cam);
        const proj = drawNetwork(t, cam);
        drawChain(t, proj);
        const p = drawReticle(t, proj);
        if (p) apertureCenter = [p.x, p.y];
        if (!low) bloom.apply(ctx, canvas, 0.75);
      } else {
        drawArchive(t, apertureCenter[0], apertureCenter[1]);
      }

      // aperture: closes on the signal, re-opens on the archive
      const R = Math.hypot(W, H);
      const [cx, cy] = apertureCenter;
      const closing = ease.inOutCubic(seg(t, T.close[0], T.close[1]));
      const opening = ease.outQuint(seg(t, T.open[0], T.open[1]));
      if (closing > 0 && t < T.swap) drawAperture(cx, cy, lerp(R, 14, closing), closing * 0.9);
      else if (t >= T.swap && opening < 1) {
        drawAperture(cx, cy, lerp(14, R, opening), 0.9 + opening * 0.6);
        if (opening < 0.2) {
          ctx.fillStyle = rgba(P.bright, (0.2 - opening) * 2.5);
          ctx.beginPath(); ctx.arc(cx, cy, 14 + opening * 120, 0, K.TAU); ctx.fill();
        }
      }
      // the archive drifts to the centre of the frame while it opens
      if (t >= T.swap) apertureCenter = [lerp(apertureCenter[0], W / 2, 0.12), lerp(apertureCenter[1], H / 2, 0.12)];

      // exit: the frame dissolves outwards from the archive
      const ex = seg(t, T.exit[0], T.exit[1]);
      if (ex > 0) {
        const r = ease.inCubic(ex) * R * 1.1;
        ctx.globalCompositeOperation = 'destination-out';
        const g = ctx.createRadialGradient(W / 2, H / 2, Math.max(0, r - 160), W / 2, H / 2, r + 1);
        g.addColorStop(0, 'rgba(0,0,0,1)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#000';
        if (r > 160) { ctx.beginPath(); ctx.arc(W / 2, H / 2, r - 160, 0, K.TAU); ctx.fill(); }
        ctx.globalCompositeOperation = 'source-over';
      }
      updateDom(t);
    }

    return {
      duration: T.end,
      reducedDuration: 2000,
      ground: P.ground,
      render(t, isReduced) {
        if (isReduced) {
          // Reduced motion: a still composition of the archive and the title,
          // faded in and out with opacity only.
          const still = T.title[1] + 100;
          apertureCenter = [W / 2, H / 2];
          ctx.clearRect(0, 0, W, H);
          drawArchive(still, W / 2, H / 2);
          updateDom(still);
          const a = Math.min(seg(t, 0, 250), 1 - seg(t, 1700, 2000));
          canvas.style.opacity = a.toFixed(3);
          root.style.opacity = a.toFixed(3);
          return;
        }
        render(t);
      },
      resize(w, h) { W = w; H = h; bloom.resize(canvas.width, canvas.height); },
      degrade() { low = true; },
      dispose() { root.remove(); bloom.levels.forEach((c) => { c.width = c.height = 1; }); },
    };
  }

  window.MaviUniverse.scenes.huntress = scene;
})();
