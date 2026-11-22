(() => {
  const screen = document.getElementById('preIntro');
  if (!screen) return;

  const phases = [...screen.querySelectorAll('[data-phase]')];
  const phaseLabel = screen.querySelector('[data-prelude-phase]');
  const status = screen.querySelector('[data-prelude-status]');
  const progress = screen.querySelector('[data-prelude-progress]');
  const continueButton = screen.querySelector('[data-prelude-continue]');
  const skipButton = screen.querySelector('[data-prelude-skip]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const seenKey = 'mavi-prelude-seen-v1';
  const labels = [
    ['INITIALISATION', 'INITIALIZING', 'A INICIALIZAR'],
    ['EXTRACTION', 'EXTRACTION', 'EXTRAÇÃO'],
    ['DÉCHIFFREMENT', 'DECRYPTION', 'DESCRIPTAÇÃO'],
    ['MESSAGE DÉCOUVERT', 'MESSAGE REVEALED', 'MENSAGEM REVELADA'],
  ];
  let timer = 0;
  let finishCallback = null;
  let hasRun = false;

  function setPhase(index, instant = false) {
    phases.forEach((phase, position) => { phase.hidden = position !== index; });
    phaseLabel.textContent = labels[index][window.MaviI18n?.language === 'en' ? 1 : window.MaviI18n?.language === 'pt' ? 2 : 0];
    status.textContent = index === 3 ? 'CANAL OUVERT' : 'CANAL SÉCURISÉ';
    progress.style.transform = `scaleX(${(index + 1) / phases.length})`;
    screen.dataset.phase = String(index);
    if (index === 3) {
      continueButton.hidden = false;
      screen.querySelector('[data-prelude-hint]').hidden = true;
      if (instant) screen.classList.add('prelude-settled');
    }
  }

  function markSeen() {
    try { localStorage.setItem(seenKey, '1'); } catch { /* Continue normally when storage is blocked. */ }
  }

  function close() {
    if (!finishCallback) return;
    const next = finishCallback;
    finishCallback = null;
    clearTimeout(timer);
    markSeen();
    screen.classList.add('is-closing');
    document.body.classList.remove('prelude-open');
    const shell = document.querySelector('.shell');
    if (shell) shell.inert = false;
    const done = () => {
      screen.hidden = true;
      screen.classList.remove('is-closing', 'prelude-settled');
      screen.removeEventListener('transitionend', onTransitionEnd);
      next();
    };
    function onTransitionEnd(event) {
      if (event.target === screen && event.propertyName === 'opacity') done();
    }
    if (reducedMotion.matches) done();
    else {
      screen.addEventListener('transitionend', onTransitionEnd);
      setTimeout(() => {
        if (!screen.hidden && screen.classList.contains('is-closing')) done();
      }, 420);
    }
  }

  function skip() {
    clearTimeout(timer);
    if (finishCallback) close();
  }

  function run(next, force = false) {
    let seen = false;
    try { seen = localStorage.getItem(seenKey) === '1'; } catch { /* The first-run sequence remains available. */ }
    if ((seen || hasRun) && !force) {
      next();
      return;
    }

    hasRun = true;
    finishCallback = next;
    screen.hidden = false;
    screen.classList.remove('is-closing', 'prelude-settled');
    document.body.classList.add('prelude-open');
    const shell = document.querySelector('.shell');
    if (shell) shell.inert = true;
    setPhase(0);
    skipButton.focus({ preventScroll: true });

    if (reducedMotion.matches) {
      setPhase(3, true);
      continueButton.focus({ preventScroll: true });
      return;
    }

    let index = 0;
    const advance = () => {
      if (!finishCallback) return;
      index += 1;
      setPhase(index);
      if (index < phases.length - 1) timer = setTimeout(advance, 850);
    };
    timer = setTimeout(advance, 850);
  }

  continueButton.addEventListener('click', skip);
  skipButton.addEventListener('click', skip);
  document.addEventListener('mavi-language-change', () => {
    const index = Number(screen.dataset.phase || 0);
    phaseLabel.textContent = labels[index][window.MaviI18n?.language === 'en' ? 1 : window.MaviI18n?.language === 'pt' ? 2 : 0];
  });
  screen.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      skip();
      return;
    }
    if (event.key !== 'Tab') return;
    const controls = [...screen.querySelectorAll('button:not([hidden]), a[href]')];
    const first = controls[0], last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  reducedMotion.addEventListener('change', event => {
    if (!event.matches || !finishCallback) return;
    clearTimeout(timer);
    setPhase(3, true);
    continueButton.focus({ preventScroll: true });
  });

  window.MaviPrelude = { run };
})();
