/* MAVI — Hack The Box intro: “Breaking the box”.
 *
 * A perspective floor grid, then a 3×3×3 lattice drawn edge by edge. The box
 * turns under a slow orbit, a scan plane slices it, its faces are read one by
 * one and three access points light up. The lattice becomes 27 solid cells,
 * two layers twist like a lock, the shell is pushed open, and the camera
 * flies through the lit core into the dashboard. */
(() => {
  'use strict';
  const K = window.MaviUniverseKit;
  const { clamp, lerp, seg, ease, rgba, v3 } = K;

  const P = {
    ground: '#0f161f', panel: '#141e2c', panel2: '#19283a', panel3: '#202f42', line: '#2b3a4e',
    text: '#f4f4f4', muted: '#8799b5', green: '#aced2c', soft: '#d4f690', ink: '#121c2b',
  };
  const MONO = '"Fira Code", "IBM Plex Mono", ui-monospace, Consolas, monospace';

  const COPY = {
    fr: {
      brand: 'HACK THE BOX', sub: 'DÉCOUVERTE DU SYSTÈME',
      status: ['TRAME', 'CONSTRUCTION', 'LECTURE DES SURFACES', 'POINTS D’ACCÈS', 'COUCHES INTERNES', 'SYSTÈME OUVERT'],
      faces: 'SURFACES', ports: ['22/TCP · SSH', '80/TCP · HTTP', '445/TCP · SMB', '3306/TCP · MYSQL'], open: 'OUVERT',
      kicker: 'MAVI ARENA · LABS', title: ['HACK', 'THE', 'BOX'], tagline: 'Ouvrir la box, couche après couche.',
      machines: 'machines au carnet', announce: 'Introduction Hack The Box : ouvrir la box.',
    },
    en: {
      brand: 'HACK THE BOX', sub: 'SYSTEM DISCOVERY',
      status: ['FRAME', 'BUILDING', 'READING SURFACES', 'ACCESS POINTS', 'INNER LAYERS', 'SYSTEM OPEN'],
      faces: 'SURFACES', ports: ['22/TCP · SSH', '80/TCP · HTTP', '445/TCP · SMB', '3306/TCP · MYSQL'], open: 'OPEN',
      kicker: 'MAVI ARENA · LABS', title: ['HACK', 'THE', 'BOX'], tagline: 'Break the box, one layer at a time.',
      machines: 'machines in the notebook', announce: 'Hack The Box introduction: break the box.',
    },
    pt: {
      brand: 'HACK THE BOX', sub: 'DESCOBERTA DO SISTEMA',
      status: ['TRAMA', 'CONSTRUÇÃO', 'LEITURA DAS SUPERFÍCIES', 'PONTOS DE ACESSO', 'CAMADAS INTERNAS', 'SISTEMA ABERTO'],
      faces: 'SUPERFÍCIES', ports: ['22/TCP · SSH', '80/TCP · HTTP', '445/TCP · SMB', '3306/TCP · MYSQL'], open: 'ABERTO',
      kicker: 'MAVI ARENA · LABS', title: ['HACK', 'THE', 'BOX'], tagline: 'Abrir a box, camada a camada.',
      machines: 'máquinas no caderno', announce: 'Introdução Hack The Box: abrir a box.',
    },
  };

  const T = {
    grid: [0, 1100], corners: [420, 900], edges: [650, 1450], lattice: [1050, 1900],
    turn: [1100, 3300], scan: [1750, 2750], faces: [1950, 3000], ports: [2650, 3350],
    solid: [3150, 3550], explode: [3250, 3800], twist1: [3500, 3920], twist2: [3850, 4270],
    open: [4250, 5000], title: [4350, 5500], fly: [4900, 5800], exit: [5550, 6250], end: 6250,
  };
  const S = 0.8;            // cell size
  const L = S * 1.5;        // half side of the whole box

  function readMachines() {
    const v = (document.querySelector('.metric-score strong')?.textContent || '').trim();
    return /^\d+$/.test(v) ? v : null;
  }

  function scene({ canvas, ctx, ui, width, height, lang, lowPower, announce }) {
    const copy = COPY[lang] || COPY.fr;
    let W = width, H = height;
    let low = lowPower;
    const bloom = new K.Bloom();
    bloom.resize(canvas.width, canvas.height);

    /* --------------------------------------------------------- geometry */
    const cells = [];
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) cells.push({ i, j, k, core: !i && !j && !k, seed: K.hash(i * 9 + j * 3 + k + 13) });
    const CUBE = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
    const FACES = [
      { v: [4, 5, 6, 7], n: [0, 0, 1] }, { v: [1, 0, 3, 2], n: [0, 0, -1] },
      { v: [5, 1, 2, 6], n: [1, 0, 0] }, { v: [0, 4, 7, 3], n: [-1, 0, 0] },
      { v: [7, 6, 2, 3], n: [0, 1, 0] }, { v: [0, 1, 5, 4], n: [0, -1, 0] },
    ];
    // surface lattice lines (4×4 per axis minus the 4 interior ones), outer edges first
    const lattice = [];
    const steps = [-L, -L / 3, L / 3, L];
    for (let axis = 0; axis < 3; axis++) {
      for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
        const boundaryA = a === 0 || a === 3; const boundaryB = b === 0 || b === 3;
        if (!boundaryA && !boundaryB) continue;
        const p = [0, 0, 0]; const q = [0, 0, 0];
        const o1 = (axis + 1) % 3; const o2 = (axis + 2) % 3;
        p[axis] = -L; q[axis] = L; p[o1] = q[o1] = steps[a]; p[o2] = q[o2] = steps[b];
        lattice.push({ p, q, outer: boundaryA && boundaryB, order: (a * 4 + b + axis * 16) / 48 });
      }
    }
    const outerEdges = lattice.filter((l) => l.outer);
    const innerLines = lattice.filter((l) => !l.outer);
    const PORTS = [
      { at: [-S, S, L], n: [0, 0, 1] }, { at: [L, -S, 0], n: [1, 0, 0] },
      { at: [S, L, -S], n: [0, 1, 0] }, { at: [-L, 0, S], n: [-1, 0, 0] },
    ];

    /* -------------------------------------------------------------- DOM */
    const root = K.el('div', 'hb', ui);
    const hud = K.el('div', 'hb-hud', root);
    const brand = K.el('div', 'hb-brand', hud);
    K.el('span', 'hb-brand__mark', brand, 'HTB');
    const bt = K.el('span', 'hb-brand__text', brand);
    K.el('strong', '', bt, copy.brand);
    K.el('small', '', bt, copy.sub);
    const status = K.el('div', 'hb-status', hud);
    const statusLabel = K.el('span', 'hb-status__label', status, copy.status[0]);
    const statusBar = K.el('i', 'hb-status__bar', status);
    const readout = K.el('div', 'hb-readout', root);
    const roYaw = K.el('span', '', readout);
    const roPitch = K.el('span', '', readout);
    const roFaces = K.el('span', '', readout);

    const titleBox = K.el('div', 'hb-title', root);
    const kicker = K.el('p', 'hb-title__kicker', titleBox, copy.kicker);
    const h = K.el('h2', 'hb-title__name', titleBox);
    const words = copy.title.map((w, i) => {
      const clip = K.el('span', `hb-word${i === 2 ? ' is-accent' : ''}`, h);
      return K.el('span', 'hb-word__in', clip, w);
    });
    const tagline = K.el('p', 'hb-title__tagline', titleBox, copy.tagline);
    const meta = K.el('p', 'hb-title__meta', titleBox);
    let metaRead = false;
    announce(copy.announce);

    /* ---------------------------------------------------------- motion */
    function boxRotation(t) {
      const turn = ease.inOutCubic(seg(t, T.turn[0], T.turn[1]));
      return { yaw: 0.62 + turn * (Math.PI * 0.5) + t * 0.00006, pitch: 0.0 };
    }
    function cameraAt(t) {
      const orbit = -0.35 + t * 0.00005;
      const elev = lerp(0.62, 0.48, ease.inOutCubic(seg(t, 0, 3000)));
      const portrait = H > W;
      const dist0 = portrait ? 13 : 9.6;
      const fly = ease.inExpo(seg(t, T.fly[0], T.fly[1]));
      const dist = lerp(dist0, 1.35, fly);
      const eye = [Math.sin(orbit) * Math.cos(elev) * dist, Math.sin(elev) * dist, -Math.cos(orbit) * Math.cos(elev) * dist];
      const lift = lerp(-0.15, 0.35, ease.inOutCubic(seg(t, T.open[0], T.fly[0] + 300)));
      const fov = lerp(portrait ? 56 : 40, 78, fly);
      const cy = H * (portrait ? 0.42 : 0.45);
      return { cam: K.camera(eye, [0, lift, 0], fov, W, H, W / 2, cy), eye };
    }

    function cellPoint(c, local, t, rot) {
      // explode, twists, open push — in box space, then the box rotation
      const gap = lerp(0, 0.34, ease.inOutCubic(seg(t, T.explode[0], T.explode[1]))) * (1 - ease.inCubic(seg(t, T.open[0], T.open[1])) * 0.4);
      const unit = S + gap;
      let p = [c.i * unit + local[0] * S / 2, c.j * unit + local[1] * S / 2, c.k * unit + local[2] * S / 2];
      const tw1 = ease.inOutCubic(seg(t, T.twist1[0], T.twist1[1])) * Math.PI / 2;
      const tw2 = ease.inOutCubic(seg(t, T.twist2[0], T.twist2[1])) * -Math.PI / 2;
      if (c.j === 1) p = v3.rotY(p, tw1);
      if (c.i === 1) p = v3.rotX(p, tw2);
      if (!c.core) {
        const push = ease.inCubic(seg(t, T.open[0] + c.seed * 180, T.open[1])) * 5.2;
        const dir = v3.norm([c.i, c.j, c.k]);
        p = [p[0] + dir[0] * push, p[1] + dir[1] * push, p[2] + dir[2] * push];
        const spin = push * 0.25 * (c.seed - 0.5);
        p = v3.rotZ(p, spin);
      }
      return v3.rotX(v3.rotY(p, rot.yaw), rot.pitch);
    }
    const boxPoint = (p, rot) => v3.rotX(v3.rotY(p, rot.yaw), rot.pitch);

    /* ------------------------------------------------------------ draw */
    function drawFloor(t, cam) {
      const k = seg(t, T.grid[0], T.grid[1]);
      const fade = 1 - ease.inCubic(seg(t, T.fly[0], T.fly[0] + 500));
      if (k <= 0 || fade <= 0) return;
      const y = -2.6; const R = 16;
      const reach = ease.outCubic(k) * R;
      ctx.lineWidth = 1;
      for (let i = -R; i <= R; i += low ? 2 : 1) {
        for (const axis of [0, 1]) {
          const a = axis ? [i, y, -reach] : [-reach, y, i];
          const b = axis ? [i, y, reach] : [reach, y, i];
          const pa = cam.project(a); const pb = cam.project(b);
          if (!pa || !pb) continue;
          const near = 1 - Math.abs(i) / R;
          ctx.strokeStyle = rgba(i === 0 ? P.green : '#4a6280', (i === 0 ? 0.22 : 0.18) * near * fade * k);
          ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
        }
      }
      // contact shadow under the box
      const c = cam.project([0, y, 0]);
      if (c) {
        const r = c.s * 2.6;
        const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, r);
        g.addColorStop(0, rgba(P.green, 0.10 * fade));
        g.addColorStop(1, rgba(P.green, 0));
        ctx.fillStyle = g;
        ctx.save(); ctx.translate(c.x, c.y); ctx.scale(1, 0.35); ctx.translate(-c.x, -c.y);
        ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, K.TAU); ctx.fill(); ctx.restore();
      }
    }

    function line3(cam, a, b, k = 1) {
      const pa = cam.project(a); const pb = cam.project(b);
      if (!pa || !pb) return;
      ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(lerp(pa.x, pb.x, k), lerp(pa.y, pb.y, k)); ctx.stroke();
    }

    function drawWire(t, cam, rot) {
      const wireOut = 1 - seg(t, T.solid[0], T.solid[1]);
      if (wireOut <= 0) return;
      // corners
      const ck = seg(t, T.corners[0], T.corners[1]);
      CUBE.forEach((c, i) => {
        const k = ease.outBack(seg(ck, i / 10, i / 10 + 0.5), 2.4);
        if (k <= 0) return;
        const p = cam.project(boxPoint([c[0] * L, c[1] * L, c[2] * L], rot));
        if (!p) return;
        ctx.fillStyle = rgba(P.soft, wireOut);
        ctx.fillRect(p.x - 2.5 * k, p.y - 2.5 * k, 5 * k, 5 * k);
      });
      // inner lattice
      const lk = seg(t, T.lattice[0], T.lattice[1]);
      ctx.lineWidth = 1;
      ctx.strokeStyle = rgba(P.green, 0.28 * wireOut);
      innerLines.forEach((l) => {
        const k = ease.outCubic(seg(lk, l.order * 0.6, l.order * 0.6 + 0.4));
        if (k > 0) line3(cam, boxPoint(l.p, rot), boxPoint(l.q, rot), k);
      });
      // outer edges, drawn from both ends towards the middle
      const ek = seg(t, T.edges[0], T.edges[1]);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = rgba(P.green, 0.95 * wireOut);
      outerEdges.forEach((l, n) => {
        const k = ease.inOutCubic(seg(ek, n / 16, n / 16 + 0.35)) * 0.5;
        if (k <= 0) return;
        const a = boxPoint(l.p, rot); const b = boxPoint(l.q, rot);
        line3(cam, a, b, k); line3(cam, b, a, k);
      });
    }

    function drawScan(t, cam, rot) {
      const k = seg(t, T.scan[0], T.scan[1]);
      if (k <= 0 || k >= 1) return;
      const y = lerp(-L * 1.05, L * 1.05, ease.inOutCubic(k));
      const fade = Math.sin(k * Math.PI);
      const big = L * 1.9;
      const quad = (r) => [[-r, y, -r], [r, y, -r], [r, y, r], [-r, y, r]].map((p) => cam.project(boxPoint(p, rot)));
      const plane = quad(big);
      if (plane.every(Boolean)) {
        ctx.fillStyle = rgba(P.green, 0.05 * fade);
        ctx.beginPath(); plane.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = rgba(P.green, 0.18 * fade); ctx.lineWidth = 1; ctx.stroke();
      }
      const cut = quad(L);
      if (cut.every(Boolean)) {
        ctx.fillStyle = rgba(P.soft, 0.12 * fade);
        ctx.beginPath(); cut.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = rgba(P.soft, 0.95 * fade); ctx.lineWidth = 1.8; ctx.stroke();
        ctx.strokeStyle = rgba(P.soft, 0.4 * fade); ctx.lineWidth = 1;
        for (const s of [-L / 3, L / 3]) {
          line3(cam, boxPoint([s, y, -L], rot), boxPoint([s, y, L], rot));
          line3(cam, boxPoint([-L, y, s], rot), boxPoint([L, y, s], rot));
        }
      }
    }

    function faceVisible(normal, point, eye, rot) {
      const n = boxPoint(normal, rot);
      const p = boxPoint(point, rot);
      return v3.dot(n, v3.sub(eye, p)) > 0;
    }

    function drawFaceReads(t, cam, rot, eye) {
      let read = 0;
      FACES.forEach((f, i) => {
        const at = T.faces[0] + i * 160;
        const k = seg(t, at, at + 520);
        if (t > at) read = i + 1;
        if (k <= 0 || k >= 1) return;
        const pts = f.v.map((vi) => CUBE[vi]).map((c) => [c[0] * L, c[1] * L, c[2] * L]);
        if (!faceVisible(f.n, [f.n[0] * L, f.n[1] * L, f.n[2] * L], eye, rot)) return;
        const pr = pts.map((p) => cam.project(boxPoint(p, rot)));
        if (!pr.every(Boolean)) return;
        const a = Math.sin(k * Math.PI);
        ctx.save();
        ctx.beginPath(); pr.forEach((p, n) => (n ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.closePath();
        ctx.fillStyle = rgba(P.green, 0.10 * a); ctx.fill();
        ctx.clip();
        // hatch sweeping across the face
        ctx.strokeStyle = rgba(P.soft, 0.35 * a);
        ctx.lineWidth = 1;
        const [p0, p1, , p3] = pr;
        for (let s = 0; s <= 1.001; s += 1 / 12) {
          const u = s * k * 1.2;
          if (u > 1) break;
          ctx.beginPath();
          ctx.moveTo(lerp(p0.x, p1.x, u), lerp(p0.y, p1.y, u));
          ctx.lineTo(lerp(p3.x, pr[2].x, u), lerp(p3.y, pr[2].y, u));
          ctx.stroke();
        }
        ctx.restore();
      });
      return read;
    }

    function drawPorts(t, cam, rot, eye) {
      const k = seg(t, T.ports[0], T.ports[1]);
      const out = 1 - seg(t, T.solid[1], T.explode[1]);
      if (k <= 0 || out <= 0) return 0;
      let shown = 0;
      ctx.textAlign = 'left';
      PORTS.forEach((port, i) => {
        if (shown >= 3) return;
        if (!faceVisible(port.n, port.at, eye, rot)) return;
        const local = ease.outBack(seg(k, shown * 0.22, shown * 0.22 + 0.45), 2);
        if (local <= 0) { shown++; return; }
        const p = cam.project(boxPoint(port.at, rot));
        if (!p) return;
        const a = clamp(local) * out;
        const pulse = 0.5 + 0.5 * Math.sin(t * 0.014 + i);
        const r = 5 * local;
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(Math.PI / 4);
        ctx.fillStyle = rgba(P.soft, a); ctx.fillRect(-r / 2, -r / 2, r, r);
        ctx.strokeStyle = rgba(P.green, a * (0.4 + 0.5 * pulse)); ctx.lineWidth = 1;
        const rr = r + 6 + pulse * 3; ctx.strokeRect(-rr / 2, -rr / 2, rr, rr);
        ctx.restore();
        // callout
        const side = p.x < W / 2 ? -1 : 1;
        const narrow = W < 640;
        const arm = narrow ? 24 : 46; const tail = narrow ? 34 : 64; const margin = 12;
        const ex = p.x + side * arm; const ey = p.y - 30;
        const reach = ease.outCubic(seg(local, 0.3, 1));
        ctx.font = `600 ${narrow ? 9 : 10.5}px ${MONO}`;
        const tw = ctx.measureText(copy.ports[i]).width;
        // keep the label inside the viewport on narrow screens
        const tx = side < 0 ? Math.max(ex - 6, margin + tw) : Math.min(ex + 6, W - margin - tw);
        ctx.strokeStyle = rgba(P.green, 0.6 * a); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(p.x + side * 8, p.y - 6); ctx.lineTo(lerp(p.x, ex, reach), lerp(p.y, ey, reach)); ctx.lineTo(clamp(ex + side * tail * reach, margin, W - margin), ey); ctx.stroke();
        ctx.textAlign = side < 0 ? 'right' : 'left';
        if (narrow) {
          // on phones the labels sit over the box: give them a plate
          const px = side < 0 ? tx - tw - 5 : tx - 5;
          ctx.fillStyle = rgba(P.ink, 0.82 * a * reach);
          ctx.fillRect(px, ey - 19, tw + 10, 36);
        }
        ctx.fillStyle = rgba(P.text, a * reach);
        ctx.fillText(copy.ports[i], tx, ey - 7);
        ctx.font = `500 ${narrow ? 8 : 9}px ${MONO}`;
        ctx.fillStyle = rgba(P.green, a * reach);
        ctx.fillText(copy.open, tx, ey + 12);
        shown++;
      });
      return shown;
    }

    function drawCells(t, cam, rot, eye) {
      const solid = ease.outCubic(seg(t, T.solid[0], T.solid[1]));
      if (solid <= 0) return null;
      const light = v3.norm([0.4, 0.8, -0.5]);
      const polys = [];
      let corePoint = null;
      for (const c of cells) {
        const verts = CUBE.map((v) => cellPoint(c, v, t, rot));
        const proj = verts.map((v) => cam.project(v));
        if (c.core) {
          const center = cellPoint(c, [0, 0, 0], t, rot);
          corePoint = cam.project(center);
        }
        for (const f of FACES) {
          const pr = f.v.map((i) => proj[i]);
          if (!pr.every(Boolean)) continue;
          const cross = (pr[1].x - pr[0].x) * (pr[2].y - pr[0].y) - (pr[1].y - pr[0].y) * (pr[2].x - pr[0].x);
          if (cross >= 0) continue; // back face
          const w = f.v.map((i) => verts[i]);
          const n = v3.norm(v3.cross(v3.sub(w[1], w[0]), v3.sub(w[2], w[0])));
          const centroid = [(w[0][0] + w[2][0]) / 2, (w[0][1] + w[2][1]) / 2, (w[0][2] + w[2][2]) / 2];
          const depth = Math.hypot(centroid[0] - eye[0], centroid[1] - eye[1], centroid[2] - eye[2]);
          const lit = clamp(0.35 + 0.65 * Math.abs(v3.dot(n, light)));
          polys.push({ pr, depth, lit, core: c.core, cell: c });
        }
      }
      polys.sort((a, b) => b.depth - a.depth);
      const openK = seg(t, T.open[0], T.open[1]);
      const glow = ease.outCubic(seg(t, T.open[0] + 150, T.open[1]));
      for (const p of polys) {
        const fadeOut = p.core ? 1 : 1 - ease.inQuad(seg(openK, 0.25 + p.cell.seed * 0.3, 1));
        if (fadeOut <= 0) continue;
        ctx.beginPath();
        p.pr.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
        ctx.closePath();
        if (p.core) {
          ctx.fillStyle = K.mix(P.panel2, P.soft, glow * (0.55 + 0.45 * p.lit), solid);
        } else {
          ctx.fillStyle = K.mix(P.panel, P.panel3, p.lit, 0.86 * solid * fadeOut);
        }
        ctx.fill();
        ctx.strokeStyle = rgba(p.core ? P.soft : P.green, (p.core ? 0.9 : 0.55 + 0.3 * p.lit) * solid * fadeOut);
        ctx.lineWidth = p.core ? 1.6 : 1;
        ctx.stroke();
      }
      // twist sparks: a bright edge flash on the layer that just locked
      for (const [range, test] of [[T.twist1, (c) => c.j === 1], [T.twist2, (c) => c.i === 1]]) {
        const f = seg(t, range[1] - 40, range[1] + 260);
        if (f <= 0 || f >= 1) continue;
        ctx.strokeStyle = rgba(P.soft, (1 - f) * 0.9);
        ctx.lineWidth = 2;
        for (const p of polys) {
          if (!test(p.cell)) continue;
          ctx.beginPath(); p.pr.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.closePath(); ctx.stroke();
        }
      }
      return corePoint;
    }

    /* ------------------------------------------------------------- DOM */
    function phaseIndex(t) {
      if (t < T.edges[0]) return 0;
      if (t < T.faces[0]) return 1;
      if (t < T.ports[0]) return 2;
      if (t < T.solid[0]) return 3;
      if (t < T.open[0]) return 4;
      return 5;
    }
    let lastPhase = -1;
    function updateDom(t, rot, faces) {
      const hudIn = ease.outCubic(seg(t, 150, 650));
      const hudOut = 1 - seg(t, T.fly[0], T.fly[0] + 400);
      hud.style.opacity = (hudIn * hudOut).toFixed(3);
      readout.style.opacity = (hudIn * hudOut * 0.9).toFixed(3);
      const ph = phaseIndex(t);
      if (ph !== lastPhase) { lastPhase = ph; statusLabel.textContent = copy.status[ph]; root.dataset.phase = String(ph); }
      statusBar.style.transform = `scaleX(${clamp(t / T.open[1]).toFixed(3)})`;
      const deg = (a) => ((a * 180 / Math.PI) % 360 + 360) % 360;
      roYaw.textContent = `YAW ${deg(rot.yaw).toFixed(1).padStart(5, '0')}°`;
      roPitch.textContent = `CELLS ${t < T.solid[0] ? '01' : '27'}`;
      roFaces.textContent = `${copy.faces} ${faces}/6`;

      const ti = seg(t, T.title[0], T.title[1]);
      const out = ease.inCubic(seg(t, T.exit[0], T.exit[1]));
      titleBox.style.opacity = ti > 0 ? (1 - out).toFixed(3) : '0';
      titleBox.style.transform = `translate(-50%, 0) scale(${1 + out * 0.12})`;
      kicker.style.opacity = ease.outCubic(seg(t, T.title[0], T.title[0] + 380)).toFixed(3);
      words.forEach((w, i) => {
        const start = T.title[0] + 80 + i * 110;
        const k = ease.outExpo(seg(t, start, start + 700));
        w.style.transform = `translateY(${((1 - k) * 105).toFixed(2)}%)`;
      });
      const tg = ease.outCubic(seg(t, T.title[0] + 520, T.title[0] + 950));
      tagline.style.opacity = tg.toFixed(3);
      tagline.style.transform = `translateY(${(1 - tg) * 8}px)`;
      if (!metaRead && t > T.title[0]) {
        metaRead = true;
        const m = readMachines();
        if (m) meta.textContent = `${m} ${copy.machines}`;
      }
      meta.style.opacity = (ease.outCubic(seg(t, T.title[0] + 700, T.title[0] + 1100)) * 0.85).toFixed(3);
    }

    /* ---------------------------------------------------------- frame */
    function frame(t) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = P.ground;
      ctx.fillRect(0, 0, W, H);
      const v = ctx.createRadialGradient(W / 2, H * 0.45, 0, W / 2, H * 0.45, Math.max(W, H) * 0.75);
      v.addColorStop(0, 'rgba(32,47,66,0.55)');
      v.addColorStop(1, 'rgba(15,22,31,0)');
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, W, H);

      const rot = boxRotation(t);
      const { cam, eye } = cameraAt(t);
      drawFloor(t, cam);
      drawWire(t, cam, rot);
      drawScan(t, cam, rot);
      const faces = t < T.faces[0] ? 0 : drawFaceReads(t, cam, rot, eye);
      const core = drawCells(t, cam, rot, eye);
      drawPorts(t, cam, rot, eye);
      if (!low) bloom.apply(ctx, canvas, t > T.open[0] ? 0.95 : 0.6);

      // fly-through: the core's light fills the lens
      const fly = seg(t, T.fly[0] + 300, T.fly[1]);
      if (fly > 0) {
        const cx = core ? core.x : W / 2; const cy = core ? core.y : H / 2;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * lerp(0.2, 1.1, fly));
        g.addColorStop(0, rgba(P.soft, 0.55 * fly));
        g.addColorStop(0.4, rgba(P.green, 0.18 * fly));
        g.addColorStop(1, rgba(P.ground, 0));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }
      // exit: a square aperture opens from the core onto the dashboard
      const ex = seg(t, T.exit[0], T.exit[1]);
      if (ex > 0) {
        const s = ease.inCubic(ex) * Math.max(W, H) * 1.25;
        ctx.globalCompositeOperation = 'destination-out';
        ctx.save();
        ctx.translate(W / 2, H / 2);
        ctx.rotate((1 - ex) * Math.PI / 4);
        for (let i = 0; i < 6; i++) {
          ctx.globalAlpha = 0.35;
          const pad = i * 18;
          ctx.fillRect(-s / 2 - pad, -s / 2 - pad, s + pad * 2, s + pad * 2);
        }
        ctx.globalAlpha = 1;
        ctx.fillRect(-s / 2, -s / 2, s, s);
        ctx.restore();
        ctx.globalCompositeOperation = 'source-over';
        // frame the opening with a bright edge
        ctx.save();
        ctx.translate(W / 2, H / 2);
        ctx.rotate((1 - ex) * Math.PI / 4);
        ctx.strokeStyle = rgba(P.soft, 0.8 * (1 - ex));
        ctx.lineWidth = 2;
        ctx.strokeRect(-s / 2, -s / 2, s, s);
        ctx.restore();
      }
      updateDom(t, rot, faces);
    }

    return {
      duration: T.end,
      reducedDuration: 2000,
      ground: P.ground,
      render(t, reduced) {
        if (reduced) {
          // poster frame: the box already open, its core lit above the title
          const still = T.open[1] + 150;
          frame(still);
          updateDom(T.title[1], boxRotation(still), 6);
          const a = Math.min(seg(t, 0, 250), 1 - seg(t, 1700, 2000));
          canvas.style.opacity = a.toFixed(3);
          root.style.opacity = a.toFixed(3);
          return;
        }
        frame(t);
      },
      resize(w, hh) { W = w; H = hh; bloom.resize(canvas.width, canvas.height); },
      degrade() { low = true; },
      dispose() { root.remove(); bloom.levels.forEach((c) => { c.width = c.height = 1; }); },
    };
  }

  window.MaviUniverse.scenes.htb = scene;
})();
