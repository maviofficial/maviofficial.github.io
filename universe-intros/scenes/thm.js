/* MAVI — TryHackMe intro: “Connect to the cyber range”.
 *
 * An isometric range assembles from an empty lattice: rooms rise as
 * platforms, machines boot on them, floor traces link the network, each
 * environment switches on, a lab machine is deployed, the learning path lights
 * up room by room, and the camera settles on the lab as the tunnel comes up.
 * The page is revealed through a dissolving grid of isometric tiles. */
(() => {
  'use strict';
  const K = window.MaviUniverseKit;
  const { clamp, lerp, seg, ease, rgba, mix } = K;

  const P = {
    ground: '#101521', surface: '#161c29', high: '#1d232b', accent: '#fca5a5', red: '#f87171',
    text: '#f2e9ec', muted: '#9aa3b5', wire: '#2c3a55', steel: '#3b4a66', cool: '#8fb4e8',
  };
  const MONO = '"Fira Code", "IBM Plex Mono", ui-monospace, Consolas, monospace';

  const COPY = {
    fr: {
      brand: 'TRYHACKME', sub: 'CYBER RANGE',
      status: ['ESPACE VIDE', 'INFRASTRUCTURE', 'RÉSEAU', 'ENVIRONNEMENTS', 'DÉPLOIEMENT', 'PARCOURS', 'CONNECTÉ'],
      rooms: 'ROOMS', deploying: 'DÉPLOIEMENT…', online: 'MACHINE EN LIGNE', tunnel: 'TUNNEL ÉTABLI',
      path: 'PARCOURS',
      kicker: 'MAVI ARENA · CYBER RANGE', title: 'TRYHACKME', tagline: 'Connecté au Cyber Range.',
      announce: 'Introduction TryHackMe : connexion au Cyber Range.',
    },
    en: {
      brand: 'TRYHACKME', sub: 'CYBER RANGE',
      status: ['EMPTY SPACE', 'INFRASTRUCTURE', 'NETWORK', 'ENVIRONMENTS', 'DEPLOYING', 'LEARNING PATH', 'CONNECTED'],
      rooms: 'ROOMS', deploying: 'DEPLOYING…', online: 'MACHINE ONLINE', tunnel: 'TUNNEL UP',
      path: 'PATH',
      kicker: 'MAVI ARENA · CYBER RANGE', title: 'TRYHACKME', tagline: 'Connected to the Cyber Range.',
      announce: 'TryHackMe introduction: connecting to the Cyber Range.',
    },
    pt: {
      brand: 'TRYHACKME', sub: 'CYBER RANGE',
      status: ['ESPAÇO VAZIO', 'INFRAESTRUTURA', 'REDE', 'AMBIENTES', 'IMPLANTAÇÃO', 'PERCURSO', 'LIGADO'],
      rooms: 'ROOMS', deploying: 'A IMPLANTAR…', online: 'MÁQUINA ONLINE', tunnel: 'TÚNEL ATIVO',
      path: 'PERCURSO',
      kicker: 'MAVI ARENA · CYBER RANGE', title: 'TRYHACKME', tagline: 'Ligado ao Cyber Range.',
      announce: 'Introdução TryHackMe: ligação ao Cyber Range.',
    },
  };

  // Generic training themes, not a claim about completed rooms.
  const ROOMS = [
    { name: 'START', x: 5.2, z: 5.2, w: 2, d: 2, h: 0.32, machines: 0 },
    { name: 'RECON', x: 1.4, z: 5.6, w: 2.4, d: 1.8, h: 0.5, machines: 2 },
    { name: 'WEB', x: 5.4, z: 1.2, w: 1.8, d: 2.4, h: 0.42, machines: 2 },
    { name: 'LINUX', x: 1.6, z: 1.6, w: 2.2, d: 2.2, h: 0.62, machines: 3 },
    { name: 'NETWORK', x: -2.6, z: 4.6, w: 2, d: 2, h: 0.4, machines: 2 },
    { name: 'CRYPTO', x: 5.6, z: -2.6, w: 1.8, d: 1.8, h: 0.36, machines: 1 },
    { name: 'FORENSICS', x: -1.8, z: -0.8, w: 2.2, d: 2, h: 0.5, machines: 2 },
    { name: 'PRIVESC', x: 1.8, z: -3.4, w: 2, d: 1.8, h: 0.46, machines: 1 },
    { name: 'LAB', x: -4.8, z: -4.0, w: 3, d: 3, h: 0.7, machines: 0, lab: true },
  ];
  const LINKS = [[0, 1], [0, 2], [1, 3], [2, 3], [1, 4], [2, 5], [3, 6], [4, 6], [5, 7], [6, 7], [6, 8], [4, 8], [7, 8]];
  const PATH = [0, 1, 3, 6, 8];

  const T = {
    space: [0, 800], rise: [320, 1500], machines: [950, 1750], routes: [1050, 2200],
    activate: [1850, 2750], deploy: [2450, 3450], path: [3250, 4300], connect: [4050, 4950],
    title: [4450, 5550], exit: [5500, 6250], end: 6250,
  };

  function scene({ canvas, ctx, ui, width, height, lang, lowPower, announce }) {
    const copy = COPY[lang] || COPY.fr;
    let W = width, H = height;
    let low = lowPower;
    const lab = ROOMS[8];
    const centerOf = (r) => [r.x + r.w / 2, r.z + r.d / 2];
    ROOMS.forEach((r, i) => {
      const [cx, cz] = centerOf(r);
      r.i = i; r.cx = cx; r.cz = cz;
      r.rise = lerp(T.rise[0], T.rise[1] - 420, clamp(Math.hypot(cx - 1.5, cz - 1.5) / 9)) + K.hash(i) * 120;
      r.on = T.activate[0] + i * ((T.activate[1] - T.activate[0]) / ROOMS.length);
      r.boxes = Array.from({ length: r.machines }, (_, m) => ({
        x: r.x + 0.35 + (m % 2) * (r.w * 0.5), z: r.z + 0.35 + Math.floor(m / 2) * (r.d * 0.5),
        at: T.machines[0] + (i * 70 + m * 90) % (T.machines[1] - T.machines[0] - 300),
      }));
    });
    // floor traces: L-shaped, edge to edge
    const routes = LINKS.map(([a, b], n) => {
      const A = ROOMS[a]; const B = ROOMS[b];
      const pts = [[A.cx, A.cz], [B.cx, A.cz], [B.cx, B.cz]];
      const len = Math.abs(B.cx - A.cx) + Math.abs(B.cz - A.cz);
      return { a, b, pts, len, at: T.routes[0] + n * ((T.routes[1] - T.routes[0] - 450) / LINKS.length), path: PATH.some((p, i) => i && ((PATH[i - 1] === a && p === b) || (PATH[i - 1] === b && p === a))) };
    });

    /* ------------------------------------------------------- iso camera */
    const ISO_X = Math.cos(Math.PI / 6); const ISO_Y = Math.sin(Math.PI / 6);
    let view = { s: 1, ox: 0, oy: 0 };
    function viewAt(t) {
      const portrait = H > W;
      const base = Math.min(W / (portrait ? 15 : 22), H / 12.5);
      const drift = ease.outCubic(seg(t, 0, 4000));
      const zoom = ease.inOutCubic(seg(t, T.connect[0], T.connect[1]));
      const s = base * lerp(0.92, 1.04, drift) * lerp(1, portrait ? 2.1 : 2.5, zoom);
      // focus: centre of the range, then the lab
      const fx = lerp(0.6, lab.cx, zoom); const fz = lerp(0.6, lab.cz, zoom); const fy = lerp(0, 1.1, zoom);
      const sx = (fx - fz) * ISO_X; const sy = (fx + fz) * ISO_Y - fy;
      const anchorX = lerp(W * 0.5, W * (portrait ? 0.5 : 0.66), zoom);
      const anchorY = lerp(H * (portrait ? 0.5 : 0.53), H * (portrait ? 0.34 : 0.42), zoom);
      return { s, ox: anchorX - sx * s, oy: anchorY - sy * s };
    }
    const iso = (x, y, z) => ({ x: view.ox + (x - z) * ISO_X * view.s, y: view.oy + ((x + z) * ISO_Y - y) * view.s });

    function poly(pts, fill, stroke, lw = 1) {
      ctx.beginPath();
      pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
    }
    function box(x0, z0, x1, z1, y0, y1, colors, alpha = 1, edge = null) {
      const top = [iso(x0, y1, z0), iso(x1, y1, z0), iso(x1, y1, z1), iso(x0, y1, z1)];
      const right = [iso(x1, y0, z0), iso(x1, y1, z0), iso(x1, y1, z1), iso(x1, y0, z1)];
      const left = [iso(x0, y0, z1), iso(x1, y0, z1), iso(x1, y1, z1), iso(x0, y1, z1)];
      poly(right, rgba(colors[1], alpha));
      poly(left, rgba(colors[2], alpha));
      poly(top, rgba(colors[0], alpha), edge ? rgba(edge, alpha) : null, 1);
      return top;
    }

    /* ------------------------------------------------------------- DOM */
    const root = K.el('div', 'tm', ui);
    const hud = K.el('div', 'tm-hud', root);
    const brand = K.el('div', 'tm-brand', hud);
    K.el('span', 'tm-brand__mark', brand, 'THM');
    const bt = K.el('span', 'tm-brand__text', brand);
    K.el('strong', '', bt, copy.brand);
    K.el('small', '', bt, copy.sub);
    const status = K.el('div', 'tm-status', hud);
    const statusText = K.el('span', '', status, copy.status[0]);
    const roomCount = K.el('b', '', status, `${copy.rooms} 0/${ROOMS.length}`);
    const track = K.el('div', 'tm-track', root);
    K.el('span', 'tm-track__label', track, copy.path);
    const steps = PATH.map((ri) => {
      const s = K.el('span', 'tm-step', track);
      K.el('i', '', s);
      K.el('em', '', s, ROOMS[ri].name);
      return s;
    });
    const titleBox = K.el('div', 'tm-title', root);
    const kicker = K.el('p', 'tm-title__kicker', titleBox, copy.kicker);
    const h = K.el('h2', 'tm-title__name', titleBox);
    const letters = K.letters(h, copy.title);
    const rule = K.el('span', 'tm-title__rule', titleBox);
    const tagline = K.el('p', 'tm-title__tagline', titleBox, copy.tagline);
    const meta = K.el('p', 'tm-title__meta', titleBox, (document.querySelector('[data-uintro-meta]')?.textContent || '').trim());
    announce(copy.announce);

    /* ------------------------------------------------------------ draw */
    function drawSpace(t) {
      ctx.fillStyle = P.ground;
      ctx.fillRect(0, 0, W, H);
      const g = ctx.createRadialGradient(W * 0.5, H * 0.45, 0, W * 0.5, H * 0.45, Math.max(W, H) * 0.8);
      g.addColorStop(0, 'rgba(38,54,88,0.55)');
      g.addColorStop(1, 'rgba(16,21,33,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      const k = ease.outCubic(seg(t, T.space[0], T.space[1]));
      if (k <= 0) return;
      const R = 11;
      const step = low ? 2 : 1;
      ctx.fillStyle = P.cool;
      for (let x = -R; x <= R + 2; x += step) {
        for (let z = -R; z <= R + 2; z += step) {
          const d = Math.hypot(x - 0.6, z - 0.6);
          if (d > k * R * 1.4) continue;
          const p = iso(x, 0, z);
          if (p.x < -4 || p.x > W + 4 || p.y < -4 || p.y > H + 4) continue;
          ctx.globalAlpha = 0.22 * (1 - d / (R * 1.5));
          ctx.fillRect(p.x - 0.8, p.y - 0.8, 1.6, 1.6);
        }
      }
      ctx.globalAlpha = 1;
      // horizon rings: an iso circle around the range
      for (const [r, a] of [[8.5, 0.12], [11.5, 0.07]]) {
        ctx.strokeStyle = rgba(P.cool, a * k);
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 0; i <= 96; i++) {
          const ang = (i / 96) * K.TAU * k;
          const p = iso(0.6 + Math.cos(ang) * r, 0, 0.6 + Math.sin(ang) * r);
          i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
        }
        ctx.stroke();
      }
    }

    function routePoint(r, u) {
      // position along the L-shaped trace at normalised distance u
      const [p0, p1, p2] = r.pts;
      const l1 = Math.abs(p1[0] - p0[0]); const l2 = Math.abs(p2[1] - p1[1]);
      const d = u * (l1 + l2);
      if (d <= l1) return [lerp(p0[0], p1[0], l1 ? d / l1 : 0), lerp(p0[1], p1[1], l1 ? d / l1 : 0)];
      return [p1[0], lerp(p1[1], p2[1], l2 ? (d - l1) / l2 : 0)];
    }
    function strokeRoute(r, u0, u1) {
      ctx.beginPath();
      const n = 24;
      for (let i = 0; i <= n; i++) {
        const [x, z] = routePoint(r, lerp(u0, u1, i / n));
        const p = iso(x, 0.02, z);
        i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
      }
      ctx.stroke();
    }
    function drawRoutes(t) {
      ctx.lineCap = 'round';
      const pathK = seg(t, T.path[0], T.path[1]) * (PATH.length - 1);
      for (const r of routes) {
        const k = ease.inOutCubic(seg(t, r.at, r.at + 520));
        if (k <= 0) continue;
        ctx.strokeStyle = rgba('#4d6188', 0.95);
        ctx.lineWidth = 1.5;
        strokeRoute(r, 0, k);
        // packets
        if (k >= 1 && !low) {
          for (let q = 0; q < 2; q++) {
            const u = ((t * 0.00045) + q * 0.5 + r.a * 0.13) % 1;
            const [x, z] = routePoint(r, u);
            const p = iso(x, 0.05, z);
            ctx.fillStyle = rgba(P.cool, 0.75);
            ctx.fillRect(p.x - 1.2, p.y - 1.2, 2.4, 2.4);
          }
        }
      }
      // the learning path, lit segment by segment in the accent colour
      for (let i = 1; i < PATH.length; i++) {
        const local = clamp(pathK - (i - 1));
        if (local <= 0) break;
        const r = routes.find((x) => (x.a === PATH[i - 1] && x.b === PATH[i]) || (x.b === PATH[i - 1] && x.a === PATH[i]));
        if (!r) continue;
        const forward = r.a === PATH[i - 1];
        const e = ease.inOutCubic(local);
        ctx.strokeStyle = rgba(P.accent, 0.35);
        ctx.lineWidth = 7;
        forward ? strokeRoute(r, 0, e) : strokeRoute(r, 1 - e, 1);
        ctx.strokeStyle = rgba(P.accent, 1);
        ctx.lineWidth = 2;
        forward ? strokeRoute(r, 0, e) : strokeRoute(r, 1 - e, 1);
      }
    }

    function drawRooms(t) {
      const pathK = seg(t, T.path[0], T.path[1]) * (PATH.length - 1);
      const order = [...ROOMS].sort((a, b) => (a.cx + a.cz) - (b.cx + b.cz));
      ctx.textAlign = 'center';
      for (const r of order) {
        const k = ease.outBack(seg(t, r.rise, r.rise + 560), 1.6);
        if (k <= 0) continue;
        const a = clamp(seg(t, r.rise, r.rise + 240));
        const lift = (1 - k) * -2.2;
        const on = ease.outCubic(seg(t, r.on, r.on + 380));
        const pathIndex = PATH.indexOf(r.i);
        const reached = pathIndex >= 0 && pathK >= pathIndex - 0.02;
        const topColor = reached ? mix('#2a2633', P.accent, 0.26) : mix('#1c2436', '#2b3854', on);
        const edge = reached ? P.accent : mix(P.steel, P.cool, on * 0.75);
        const top = box(r.x, r.z, r.x + r.w, r.z + r.d, lift - 0.25, lift + r.h, ['#1d2638', '#18203a', '#0c101a'], a, null);
        // the top face carries the state: idle, switched on, or reached by the path
        ctx.globalAlpha = a;
        poly(top, topColor, reached ? rgba(edge, 1) : edge, reached ? 1.6 : 1);
        ctx.globalAlpha = 1;
        // inner panel lines on the top face: rooms read as tiles
        if (on > 0) {
          ctx.strokeStyle = rgba(reached ? P.accent : P.cool, 0.18 * on);
          ctx.lineWidth = 1;
          const inset = 0.22;
          poly([iso(r.x + inset, lift + r.h, r.z + inset), iso(r.x + r.w - inset, lift + r.h, r.z + inset), iso(r.x + r.w - inset, lift + r.h, r.z + r.d - inset), iso(r.x + inset, lift + r.h, r.z + r.d - inset)], null, rgba(reached ? P.accent : P.cool, 0.22 * on));
        }
        // machines
        for (const m of r.boxes) {
          const mk = ease.outBack(seg(t, m.at, m.at + 420), 2);
          if (mk <= 0) continue;
          const y0 = lift + r.h; const hgt = 0.45 * mk;
          box(m.x, m.z, m.x + 0.42, m.z + 0.42, y0, y0 + hgt, ['#2a3550', '#1b2336', '#151c2c'], a, null);
          // screen on the front face
          const blink = 0.55 + 0.45 * Math.sin(t * 0.01 + m.x * 3);
          const s0 = iso(m.x + 0.08, y0 + hgt * 0.35, m.z + 0.42); const s1 = iso(m.x + 0.34, y0 + hgt * 0.35, m.z + 0.42);
          ctx.strokeStyle = rgba(reached ? P.accent : P.cool, 0.85 * blink * mk);
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(s0.x, s0.y); ctx.lineTo(s1.x, s1.y); ctx.stroke();
        }
        // labels
        if (on > 0 && !(r.lab && t > T.deploy[0])) {
          const p = iso(r.cx, lift + r.h + 0.9, r.cz);
          ctx.font = `600 ${W < 640 ? 8 : 9.5}px ${MONO}`;
          ctx.fillStyle = rgba(reached ? P.accent : P.text, (reached ? 1 : 0.78) * on);
          ctx.fillText(r.name, p.x, p.y - (1 - on) * 6);
          if (reached && pathIndex > 0) {
            ctx.fillStyle = rgba(P.accent, on);
            ctx.fillText('✓', p.x, p.y - 13);
          }
        }
      }
    }

    function drawLab(t) {
      const r = lab;
      const k = seg(t, T.deploy[0], T.deploy[1]);
      if (k <= 0) return null;
      const base = r.h;
      const slabs = 3;
      const cx = r.cx; const cz = r.cz;
      // deploy ring on the platform
      const ringA = Math.sin(clamp(k * 1.3) * Math.PI * 0.5);
      ctx.lineWidth = 1.2;
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = -t * 0.03;
      ctx.strokeStyle = rgba(P.accent, 0.6 * ringA);
      ctx.beginPath();
      for (let i = 0; i <= 64; i++) {
        const a = (i / 64) * K.TAU;
        const p = iso(cx + Math.cos(a) * 1.25, base + 0.01, cz + Math.sin(a) * 1.25);
        i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      for (let s = 0; s < slabs; s++) {
        const start = T.deploy[0] + 120 + s * 260;
        const sk = seg(t, start, start + 520);
        if (sk <= 0) continue;
        const drop = (1 - ease.outBack(sk, 1.4)) * 3.2;
        const y0 = base + s * 0.34 + drop;
        box(cx - 0.6, cz - 0.6, cx + 0.6, cz + 0.6, y0, y0 + 0.3, ['#2b3650', '#1c2438', '#161d2e'], clamp(sk * 3), rgba(P.accent, 0.5));
        // LEDs on the front face
        const online = t > T.deploy[1] - 200;
        for (let l = 0; l < 4; l++) {
          const p = iso(cx - 0.42 + l * 0.18, y0 + 0.15, cz + 0.6);
          const on = online || ((t * 0.02 + l + s) % 3) < 1.5;
          ctx.fillStyle = rgba(online ? P.accent : P.cool, on ? 0.95 : 0.25);
          ctx.fillRect(p.x - 1.4, p.y - 1.4, 2.8, 2.8);
        }
      }
      const top = iso(cx, base + slabs * 0.34 + 0.4, cz);
      ctx.textAlign = 'center';
      ctx.font = `600 ${W < 640 ? 8.5 : 10}px ${MONO}`;
      const online = t > T.deploy[1] - 200;
      ctx.fillStyle = rgba(online ? P.accent : P.text, 0.9 * clamp(k * 4) * (1 - seg(t, T.connect[0], T.connect[0] + 300)));
      ctx.fillText(online ? copy.online : copy.deploying, top.x, top.y - 16);
      return top;
    }

    function drawTunnel(t, top) {
      const k = seg(t, T.connect[0], T.connect[1]);
      if (k <= 0 || !top) return;
      const e = ease.outCubic(k);
      // a vertical uplink and expanding iso rings: the VPN tunnel coming up
      const g = ctx.createLinearGradient(top.x, top.y, top.x, 0);
      g.addColorStop(0, rgba(P.accent, 0.85 * e));
      g.addColorStop(1, rgba(P.accent, 0));
      ctx.strokeStyle = g;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(top.x, top.y); ctx.lineTo(top.x, top.y - H * e); ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const q = ((k * 1.6) + i * 0.25) % 1;
        const rr = 0.4 + q * 3.2;
        ctx.strokeStyle = rgba(P.accent, (1 - q) * 0.5 * e);
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let j = 0; j <= 48; j++) {
          const a = (j / 48) * K.TAU;
          const p = iso(lab.cx + Math.cos(a) * rr, lab.h + 1.1 + q * 0.4, lab.cz + Math.sin(a) * rr);
          j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
        }
        ctx.stroke();
      }
      ctx.textAlign = 'center';
      ctx.font = `600 ${W < 640 ? 9 : 10.5}px ${MONO}`;
      ctx.fillStyle = rgba(P.accent, e * (1 - seg(t, T.exit[0], T.exit[0] + 200)));
      ctx.fillText(copy.tunnel, top.x, top.y - 26 - 30 * e);
    }

    /* ------------------------------------------------------------- DOM */
    function phaseIndex(t) {
      if (t < T.rise[0] + 300) return 0;
      if (t < T.routes[0]) return 1;
      if (t < T.activate[0]) return 2;
      if (t < T.deploy[0]) return 3;
      if (t < T.path[0]) return 4;
      if (t < T.connect[0]) return 5;
      return 6;
    }
    let lastPhase = -1;
    function updateDom(t) {
      const hudIn = ease.outCubic(seg(t, 150, 650));
      const hudOut = 1 - seg(t, T.title[0], T.title[0] + 400);
      hud.style.opacity = (hudIn * (1 - seg(t, T.exit[0], T.exit[0] + 300))).toFixed(3);
      track.style.opacity = (ease.outCubic(seg(t, T.path[0] - 300, T.path[0])) * hudOut).toFixed(3);
      const ph = phaseIndex(t);
      if (ph !== lastPhase) { lastPhase = ph; statusText.textContent = copy.status[ph]; root.dataset.phase = String(ph); }
      const on = ROOMS.filter((r) => t > r.on).length;
      roomCount.textContent = `${copy.rooms} ${on}/${ROOMS.length}`;
      const pathK = seg(t, T.path[0], T.path[1]) * (PATH.length - 1);
      steps.forEach((s, i) => s.classList.toggle('is-done', pathK >= i - 0.02));

      const ti = seg(t, T.title[0], T.title[1]);
      const out = ease.inCubic(seg(t, T.exit[0], T.exit[1]));
      titleBox.style.opacity = ti > 0 ? (1 - out).toFixed(3) : '0';
      titleBox.style.setProperty('--tm-y', `${(-out * 18).toFixed(1)}px`);
      kicker.style.opacity = ease.outCubic(seg(t, T.title[0], T.title[0] + 350)).toFixed(3);
      letters.forEach((span, i) => {
        const start = T.title[0] + 60 + i * 45;
        const k = ease.outBack(seg(t, start, start + 520), 1.5);
        span.style.opacity = clamp(k * 1.4).toFixed(3);
        span.style.transform = `translateY(${((1 - k) * -42).toFixed(1)}px)`;
      });
      rule.style.transform = `scaleX(${ease.outExpo(seg(t, T.title[0] + 380, T.title[0] + 1100)).toFixed(3)})`;
      const tg = ease.outCubic(seg(t, T.title[0] + 520, T.title[0] + 950));
      tagline.style.opacity = tg.toFixed(3);
      tagline.style.transform = `translateY(${(1 - tg) * 8}px)`;
      meta.style.opacity = (ease.outCubic(seg(t, T.title[0] + 700, T.title[0] + 1100)) * 0.9).toFixed(3);
    }

    /* ----------------------------------------------------------- frame */
    function frame(t) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, W, H);
      view = viewAt(t);
      drawSpace(t);
      drawRoutes(t);
      drawRooms(t);
      const top = drawLab(t);
      drawTunnel(t, top);

      // exit: the range dissolves through isometric tiles, from the lab outwards
      const ex = seg(t, T.exit[0], T.exit[1]);
      if (ex > 0) {
        const cell = Math.max(46, Math.min(W, H) / 11);
        const hw = cell; const hh = cell * ISO_Y / ISO_X;
        const ox = top ? top.x : W / 2; const oy = top ? top.y : H / 2;
        const maxD = Math.hypot(W, H);
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = '#000';
        for (let gy = -1; gy * hh / 2 < H + hh; gy++) {
          for (let gx = -1; gx * hw < W + hw; gx++) {
            const x = gx * hw + (Math.abs(gy) % 2 ? hw / 2 : 0); const y = gy * hh / 2;
            const d = Math.hypot(x - ox, y - oy) / maxD;
            const k = ease.outCubic(clamp((ex * 1.3 - d) / 0.32));
            if (k <= 0) continue;
            const sx = hw / 2 * k * 1.02; const sy = hh / 2 * k * 1.02;
            ctx.beginPath();
            ctx.moveTo(x, y - sy); ctx.lineTo(x + sx, y); ctx.lineTo(x, y + sy); ctx.lineTo(x - sx, y);
            ctx.closePath();
            ctx.fill();
          }
        }
        ctx.globalCompositeOperation = 'source-over';
      }
      updateDom(t);
    }

    return {
      duration: T.end,
      reducedDuration: 2000,
      ground: P.ground,
      render(t, reduced) {
        if (reduced) {
          frame(T.title[1] - 100);
          const a = Math.min(seg(t, 0, 250), 1 - seg(t, 1700, 2000));
          canvas.style.opacity = a.toFixed(3);
          root.style.opacity = a.toFixed(3);
          return;
        }
        frame(t);
      },
      resize(w, hh) { W = w; H = hh; },
      degrade() { low = true; },
      dispose() { root.remove(); },
    };
  }

  window.MaviUniverse.scenes.thm = scene;
})();
