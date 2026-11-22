(() => {
  const matrixReduced = matchMedia('(prefers-reduced-motion: reduce)');
  const matrixChars = '01アイウエオカキクケコサシスセソタチツテト';
  const matrixRandom = (seed) => () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const matrixLayers = [['matrix', false, 'page'], ['matrixFront', true, 'page'], ['preludeMatrix', false, 'prelude'], ['preludeMatrixFront', true, 'prelude'], ['matrixIntro', false, 'boot'], ['matrixIntroFront', true, 'boot']].map(([id, front, mode]) => {
    const canvas = document.getElementById(id);
    if (!canvas) return null;
    const ctx = canvas.getContext('2d', { alpha: true });
    return { canvas, ctx, front, mode, gap: front ? 48 : 25, alpha: front ? .4 : .3, speed: front ? .7 : .9, seed: front ? 0x4d415649 : 0x4d415649 ^ 0x2026, random: null, drops: [], enabled: [], cols: 0 };
  }).filter(Boolean);
  let matrixRaf = 0, matrixTimer = 0, matrixLast = 0;
  function resizeMatrix() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    for (const layer of matrixLayers) {
      const { canvas, ctx, gap, front } = layer;
      canvas.width = Math.round(innerWidth * dpr); canvas.height = Math.round(innerHeight * dpr);
      canvas.style.width = `${innerWidth}px`; canvas.style.height = `${innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      layer.random = matrixRandom(layer.seed);
      layer.cols = Math.ceil(innerWidth / gap);
      // Scatter the first glyphs through the viewport. Starting every stream
      // above the screen made the Matrix rain appear at a different density
      // on each route depending on how long it had been open.
      layer.drops = Array.from({ length: layer.cols }, () => layer.random() * innerHeight / gap);
      layer.enabled = Array.from({ length: layer.cols }, () => !front || layer.random() < .24);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
    }
    matrixLast = 0;
    scheduleMatrix();
  }
  function drawMatrix(now) {
    matrixRaf = 0;
    if (document.hidden || matrixReduced.matches) return;
    if (now - matrixLast >= 82) {
      matrixLast = now;
      const preludeVisible = !!document.getElementById('preIntro') && !document.getElementById('preIntro').hidden;
      const bootVisible = !!document.getElementById('bootScreen') && !document.getElementById('bootScreen').hidden;
      const activeMode = preludeVisible ? 'prelude' : bootVisible ? 'boot' : 'page';
      for (const layer of matrixLayers) {
        const { ctx, front, gap, alpha, speed, cols, drops, enabled, random } = layer;
        if (layer.mode !== activeMode) continue;
        if (layer.canvas.closest('[hidden]')) continue;
        if (front) ctx.clearRect(0, 0, innerWidth, innerHeight);
        else { ctx.fillStyle = 'rgba(3,8,4,.12)'; ctx.fillRect(0, 0, innerWidth, innerHeight); }
        ctx.font = '12px monospace';
        for (let i = 0; i < cols; i++) {
          if (front && !enabled[i] && random() < .0015) enabled[i] = true;
          if (front && enabled[i] && drops[i] * gap > innerHeight + random() * 300) enabled[i] = false;
          if (front && !enabled[i]) continue;
          ctx.fillStyle = '#94ef57';
          const trailLength = front ? 7 : 1;
          for (let trail = 0; trail < trailLength; trail++) {
            ctx.globalAlpha = alpha * (front ? Math.max(.12, 1 - trail / trailLength) : 1);
            ctx.fillText(matrixChars[Math.floor(random() * matrixChars.length)], i * gap, drops[i] * gap - trail * 14);
          }
          if (drops[i] * gap > innerHeight && random() > (front ? .985 : .976)) drops[i] = 0;
          drops[i] += speed;
        }
        ctx.globalAlpha = 1;
      }
    }
    matrixTimer = window.setTimeout(() => { matrixTimer = 0; matrixRaf = requestAnimationFrame(drawMatrix); }, 82);
  }
  function scheduleMatrix() {
    if (!matrixReduced.matches && !document.hidden && !matrixRaf && !matrixTimer) matrixRaf = requestAnimationFrame(drawMatrix);
  }
  function stopMatrix() {
    if (matrixRaf) cancelAnimationFrame(matrixRaf);
    if (matrixTimer) clearTimeout(matrixTimer);
    matrixRaf = matrixTimer = 0;
  }
  if (matrixLayers.length) {
    window.addEventListener('resize', resizeMatrix, { passive: true });
    document.addEventListener('visibilitychange', () => document.hidden ? stopMatrix() : scheduleMatrix());
    matrixReduced.addEventListener?.('change', () => {
      if (matrixReduced.matches) { stopMatrix(); matrixLayers.forEach(({ ctx, canvas }) => ctx.clearRect(0, 0, canvas.width, canvas.height)); }
      else resizeMatrix();
    });
    resizeMatrix();
  }

  const screen = document.getElementById('preIntro');
  if (!screen || screen.dataset.preludeMode !== 'mavi') return;
  const log = screen.querySelector('[data-prelude-log]');
  const message = screen.querySelector('[data-prelude-message]');
  const phaseLabel = screen.querySelector('[data-prelude-phase]');
  const status = screen.querySelector('[data-prelude-status]');
  const progress = screen.querySelector('[data-prelude-progress]');
  const continueButton = screen.querySelector('[data-prelude-continue]');
  const showAllButton = screen.querySelector('[data-prelude-show-all]');
  const skipButton = screen.querySelector('[data-prelude-skip]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const seenKey = screen.dataset.preludeStorageKey || 'mavi-prelude-seen-v2';
  const isMavi = screen.dataset.preludeMode === 'mavi';
  const copy = {
    fr: {
      labels: ['INITIALISATION', 'EXTRACTION', 'DÉCHIFFREMENT', 'MESSAGE DÉCOUVERT'],
      status: ['CANAL SÉCURISÉ', 'CANAL SÉCURISÉ', 'CANAL OUVERT', 'IDENTITÉ CONFIRMÉE'],
      continue: 'Continuer', reveal: 'Afficher le texte', skip: 'Passer vers Mavi Arena', skipMavi: 'Passer le message', enter: 'Continuer vers le parcours', enterMavi: 'Découvrir Mavi',
      lines: [
        ['Initialisation...', 'Analyse du système...', 'Données inhabituelles détectées.', 'Fragment masqué identifié.'],
        ['Extraction des données...', 'Reconstruction en cours...', 'Vérification d’intégrité : OK', 'Message personnel détecté.'],
        ['Déchiffrement terminé.', 'Identité vérifiée.', 'Accès autorisé.'],
      ],
      stamp: 'ACCÈS VALIDÉ — SECRET DÉCOUVERT !',
      paragraphs: [
        [['Un CV montre ce que j’ai fait. Ce site montre ce que j’aime faire. Mais aucun des deux ne montre vraiment jusqu’où je suis prêt à aller pour comprendre, apprendre et progresser.']],
        [['Aujourd’hui, j’approfondis la cybersécurité en analysant des systèmes, en pratiquant sur des challenges et en construisant des outils.']],
        [['Ce site Mavi rassemble des projets, des essais et des recherches issus de ce parcours.']],
        [['P.-S. : Merci d’avoir été assez curieux pour trouver ce message.']],
      ],
      phase: i => `ÉTAPE 0${i + 1} · 04`, title: 'Le futur n’attend<br><em>pas le décryptage.</em>', heading: 'MAVI ARENA · MESSAGE INTERCEPTÉ', intro: 'Quelques fragments traversent le bruit. À toi d’ouvrir le canal.',
      footer: 'MESSAGE PERSONNEL · MAVI', mavi: '← Accueil Mavi', scoreboard: 'SCOREBOARD OFFICIEL'
    },
    en: {
      labels: ['INITIALIZATION', 'EXTRACTION', 'DECRYPTION', 'MESSAGE REVEALED'],
      status: ['SECURE CHANNEL', 'SECURE CHANNEL', 'CHANNEL OPEN', 'IDENTITY CONFIRMED'],
      continue: 'Continue', reveal: 'Show the text', skip: 'Skip to Mavi Arena', skipMavi: 'Skip this message', enter: 'Continue to the CTF', enterMavi: 'Explore Mavi',
      lines: [
        ['Initializing...', 'Analyzing system...', 'Unusual data detected.', 'Hidden fragment identified.'],
        ['Extracting data...', 'Reconstruction in progress...', 'Integrity check: OK', 'Personal message detected.'],
        ['Decryption complete.', 'Identity verified.', 'Access granted.'],
      ],
      stamp: 'ACCESS GRANTED — SECRET FOUND!',
      paragraphs: [
        [['A CV shows what I’ve done. This site shows what I like to do. But neither really shows how far I’m willing to go to understand, learn, and improve.']],
        [['Today I’m going deeper into cybersecurity by analyzing systems, practising on challenges and building tools.']],
        [['This Mavi archive brings together projects, experiments and research from that path.']],
        [['P.S. Thanks for being curious enough to find this message.']],
      ],
      phase: i => `STEP 0${i + 1} · 04`, title: 'The future won’t wait<br><em>to be decoded.</em>', heading: 'MAVI ARENA · INTERCEPTED MESSAGE', intro: 'Fragments cut through the noise. Open the channel.',
      footer: 'PERSONAL MESSAGE · MAVI', mavi: '← Mavi home', scoreboard: 'OFFICIAL SCOREBOARD'
    },
    pt: {
      labels: ['INICIALIZAÇÃO', 'EXTRAÇÃO', 'DESCRIPTAÇÃO', 'MENSAGEM REVELADA'],
      status: ['CANAL SEGURO', 'CANAL SEGURO', 'CANAL ABERTO', 'IDENTIDADE CONFIRMADA'],
      continue: 'Continuar', reveal: 'Mostrar o texto', skip: 'Saltar para a Mavi Arena', skipMavi: 'Ignorar a mensagem', enter: 'Continuar para o CTF', enterMavi: 'Explorar Mavi',
      lines: [
        ['A inicializar...', 'A analisar o sistema...', 'Dados invulgares detetados.', 'Fragmento oculto identificado.'],
        ['A extrair dados...', 'Reconstrução em curso...', 'Verificação de integridade: OK', 'Mensagem pessoal detetada.'],
        ['Descriptação concluída.', 'Identidade verificada.', 'Acesso autorizado.'],
      ],
      stamp: 'ACESSO AUTORIZADO — SEGREDO DESCOBERTO!',
      paragraphs: [
        [['Um CV mostra o que fiz. Este site mostra o que gosto de fazer. Mas nenhum dos dois mostra realmente até onde estou disposto a ir para compreender, aprender e evoluir.']],
        [['Hoje aprofundo a cibersegurança através da análise de sistemas, da prática em desafios e da criação de ferramentas.']],
        [['Este arquivo Mavi reúne projetos, experiências e investigações desse percurso.']],
        [['P.S.: Obrigado por teres sido curioso o suficiente para encontrar esta mensagem.']],
      ],
      phase: i => `ETAPA 0${i + 1} · 04`, title: 'O futuro não espera<br><em>ser descodificado.</em>', heading: 'MAVI ARENA · MENSAGEM INTERCETADA', intro: 'Alguns fragmentos atravessam o ruído. Abre o canal.',
      footer: 'MENSAGEM PESSOAL · MAVI', mavi: '← Início Mavi', scoreboard: 'SCOREBOARD OFICIAL'
    }
  };

  let timer = 0;
  let finishCallback = null;
  let hasRun = false;
  let currentPhase = 0;
  let revealed = false;

  function lang() { const selected = window.MaviI18n?.language || document.documentElement.lang; return copy[selected] ? selected : 'fr'; }
  function setUnderlyingPageInert(value) {
    const shell = document.querySelector('.shell');
    if (shell) shell.inert = value;
    else document.querySelectorAll('.site-header, #main, .site-footer').forEach(element => { element.inert = value; });
  }
  function addLogLine(text, index) {
    const row = document.createElement('p');
    row.className = 'prelude-typed-line';
    row.style.setProperty('--line-index', index);
    const prompt = document.createElement('b'); prompt.textContent = '>';
    const body = document.createElement('span'); body.textContent = text;
    row.append(prompt, body); log.append(row);
  }
  function renderDecode() {
    const row = document.createElement('div'); row.className = 'prelude-decode';
    row.setAttribute('aria-label', 'Le code hexadécimal MAVI · 2050 est décodé en direct.');
    const bytes = document.createElement('code'); bytes.className = 'prelude-hex';
    const output = document.createElement('strong'); output.className = 'prelude-decoded';
    const pairs = ['4d','41','56','49','2f','32','30','35','30'];
    const decoded = pairs.map(pair => String.fromCharCode(Number.parseInt(pair, 16)));
    pairs.forEach((pair, index) => {
      const span = document.createElement('span'); span.dataset.byte = pair; span.dataset.value = decoded[index]; span.textContent = pair;
      bytes.append(span);
    });
    const arrow = document.createElement('span'); arrow.className = 'decode-arrow'; arrow.setAttribute('aria-hidden', 'true'); arrow.textContent = '→';
    row.append(bytes, arrow, output); log.append(row);
    let index = 0;
    function decodeNext() {
      if (index >= pairs.length) { output.textContent = 'MAVI · 2050'; revealed = true; syncControls(); return; }
      const byte = bytes.children[index]; output.textContent += byte.dataset.value;
      byte.classList.add('is-decoded'); byte.textContent = byte.dataset.value.charCodeAt(0) === 32 ? '20' : byte.dataset.value;
      index += 1; timer = setTimeout(decodeNext, isMavi ? 70 : 115);
    }
    if (reducedMotion.matches) { bytes.textContent = 'MAVI · 2050'; output.textContent = 'MAVI · 2050'; revealed = true; }
    else decodeNext();
  }
  function renderFinal(instant = false) {
    const t = copy[lang()];
    message.replaceChildren(); message.hidden = false; log.hidden = true;
    const stamp = document.createElement('p'); stamp.className = 'prelude-stamp'; stamp.textContent = t.stamp; message.append(stamp);
    for (const chunks of t.paragraphs) {
      const p = document.createElement('p');
      chunks.forEach(([text, emphasis]) => {
        const node = emphasis ? document.createElement('strong') : document.createTextNode(text);
        if (emphasis) node.textContent = text;
        p.append(node);
      });
      message.append(p);
    }
    revealed = instant || reducedMotion.matches;
    if (!revealed) {
      message.classList.add('is-typing');
      const paragraphs = [...message.querySelectorAll('p:not(.prelude-stamp)')];
      paragraphs.forEach((p, i) => { p.style.setProperty('--message-delay', `${i * 540}ms`); });
      timer = setTimeout(() => { message.classList.remove('is-typing'); revealed = true; syncControls(); }, isMavi ? 1750 : 2700);
    } else { message.classList.remove('is-typing'); }
    syncControls();
  }
  function syncControls() {
    const t = copy[lang()];
    continueButton.hidden = isMavi;
    continueButton.textContent = currentPhase === 3 ? (isMavi ? t.enterMavi : t.enter) : t.continue;
    continueButton.append(Object.assign(document.createElement('span'), { textContent: ' ↗', 'aria-hidden': 'true' }));
    showAllButton.textContent = t.reveal;
    showAllButton.hidden = revealed;
    skipButton.textContent = isMavi ? t.skipMavi : t.skip;
    screen.querySelector('[data-prelude-hint]').textContent = currentPhase === 3 ? (revealed ? t.stamp : t.intro) : t.phase(currentPhase);
  }
  function showCurrentPhase(index, instant = false) {
    clearTimeout(timer); currentPhase = index; revealed = false;
    phaseLabel.textContent = `${copy[lang()].phase(index)} · ${copy[lang()].labels[index]}`;
    status.textContent = copy[lang()].status[index];
    progress.style.transform = `scaleX(${(index + 1) / 4})`;
    screen.dataset.phase = String(index);
    const t = copy[lang()];
    screen.querySelector('#preludeTitle').innerHTML = t.title;
    screen.querySelector('.prelude-kicker').innerHTML = t.heading.replace(' · ', ' <span>·</span> ');
    screen.querySelector('.prelude-lede').textContent = t.intro;
    screen.querySelector('.prelude-terminal').setAttribute('aria-label', lang() === 'fr' ? 'Séquence de décryptage' : lang() === 'en' ? 'Decryption sequence' : 'Sequência de descodificação');
    const footerNote = screen.querySelector('[data-prelude-footer]'); if (footerNote) footerNote.textContent = t.footer;
    const maviLink = screen.querySelector('[data-prelude-mavi]'); if (maviLink) { maviLink.textContent = t.mavi; maviLink.hidden = isMavi; }
    const scoreboardLink = screen.querySelector('[data-prelude-scoreboard]'); if (scoreboardLink) scoreboardLink.textContent = t.scoreboard;
    log.replaceChildren(); log.hidden = index === 3;
    message.hidden = true; message.replaceChildren();
    showAllButton.hidden = false;
    if (index === 3) {
      renderFinal(instant);
      if (instant) screen.classList.add('prelude-settled');
      return;
    }
    const lines = copy[lang()].lines[index];
    if (instant || reducedMotion.matches) {
      lines.forEach(addLogLine);
      if (index === 2) renderDecode();
      revealed = true; syncControls(); return;
    }
    let cursor = 0;
    const nextLine = () => {
      if (cursor >= lines.length) {
        if (index === 2) renderDecode();
        else { revealed = true; syncControls(); }
        return;
      }
      addLogLine(lines[cursor], cursor); cursor += 1;
      timer = setTimeout(nextLine, isMavi ? 280 : 470);
    };
    nextLine(); syncControls();
    if (isMavi) timer = setTimeout(advance, [1750, 1750, 3250][index]);
  }
  function revealCurrentText() {
    clearTimeout(timer);
    if (currentPhase === 3) { renderFinal(true); return; }
    log.replaceChildren();
    copy[lang()].lines[currentPhase].forEach(addLogLine);
    if (currentPhase === 2) {
      const row = document.createElement('div'); row.className = 'prelude-decode';
      const code = document.createElement('code'); code.textContent = '4d 41 56 49 2f 32 30 35 30';
      const arrow = document.createElement('span'); arrow.setAttribute('aria-hidden', 'true'); arrow.textContent = '→';
      const output = document.createElement('strong'); output.textContent = 'MAVI · 2050';
      row.append(code, arrow, output); log.append(row);
    }
    revealed = true; syncControls();
  }
  function markSeen() { try { localStorage.setItem(seenKey, '1'); } catch { /* Keep the sequence usable when storage is blocked. */ } }
  function close() {
    if (!finishCallback) return;
    const next = finishCallback; finishCallback = null; clearTimeout(timer); markSeen();
    screen.classList.add('is-closing'); document.body.classList.remove('prelude-open');
    setUnderlyingPageInert(false);
    const done = () => { screen.hidden = true; screen.classList.remove('is-closing','prelude-settled'); screen.removeEventListener('transitionend', onTransitionEnd); next(); };
    function onTransitionEnd(event) { if (event.target === screen && event.propertyName === 'opacity') done(); }
    if (reducedMotion.matches) done();
    else { screen.addEventListener('transitionend', onTransitionEnd); setTimeout(() => { if (!screen.hidden && screen.classList.contains('is-closing')) done(); }, 460); }
  }
  function advance() {
    if (!finishCallback) return;
    clearTimeout(timer);
    if (currentPhase < 3) showCurrentPhase(currentPhase + 1, reducedMotion.matches);
    else close();
  }
  function run(next, force = false) {
    let seen = false; try { seen = localStorage.getItem(seenKey) === '1'; } catch { /* Continue with the intro if storage is unavailable. */ }
    if ((seen || hasRun) && !force) return;
    hasRun = true; finishCallback = next; screen.hidden = false; screen.classList.remove('is-closing','prelude-settled');
    document.body.classList.add('prelude-open'); setUnderlyingPageInert(true);
    if (reducedMotion.matches) showCurrentPhase(3, true); else showCurrentPhase(0);
    skipButton.focus({ preventScroll: true });
  }

  continueButton.addEventListener('click', advance);
  showAllButton.addEventListener('click', revealCurrentText);
  skipButton.addEventListener('click', close);
  document.addEventListener('mavi-language-change', () => {
    const phase = Number(screen.dataset.phase || 0);
    if (!screen.hidden && finishCallback) showCurrentPhase(phase, revealed || reducedMotion.matches);
  });
  screen.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); if (!isMavi) close(); return; }
    if (event.key !== 'Tab') return;
    const controls = [...screen.querySelectorAll('button:not([hidden]), a[href]')];
    const first = controls[0], last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  reducedMotion.addEventListener('change', event => {
    if (!event.matches || !finishCallback) return;
    clearTimeout(timer); showCurrentPhase(3, true); continueButton.focus({ preventScroll: true });
  });
  window.MaviPrelude = { run };
})();
