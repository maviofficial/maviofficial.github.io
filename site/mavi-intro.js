(() => {
  const screen = document.getElementById('bootScreen');
  if (!screen) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cipher = screen.querySelector('.boot-cipher');
  const cipherText = cipher.textContent.trim().replace(/\r\n/g, '\n');
  const phases = [
    { at: 0, text: 'Initialisation du terminal' },
    { at: 1050, text: 'Vérification du profil joueur' },
    { at: 2200, text: 'Lecture de l’archive locale' },
    { at: 3450, text: 'Préparation de la télémétrie' },
  ];
  let ticker = 0, typing = 0, started = 0, closing = false, ready = false;

  function typeCipher() {
    clearInterval(typing);
    cipher.classList.remove('is-typing');
    if (reduced.matches) { cipher.textContent = cipherText; return; }
    cipher.textContent = '';
    cipher.classList.add('is-typing');
    let cursor = 0;
    typing = window.setInterval(() => {
      cursor = Math.min(cipherText.length, cursor + 4);
      cipher.textContent = cipherText.slice(0, cursor);
      if (cursor >= cipherText.length) {
        clearInterval(typing);
        cipher.classList.remove('is-typing');
      }
    }, 30);
  }

  function finish() {
    if (closing) return;
    closing = true;
    clearInterval(ticker);
    clearInterval(typing);
    cipher.classList.remove('is-typing');
    screen.classList.add('closing');
    document.body.classList.remove('booting');
    window.setTimeout(() => {
      screen.hidden = true;
      screen.classList.remove('active', 'closing');
      closing = false;
    }, reduced.matches ? 0 : 850);
  }

  function step() {
    const elapsed = Date.now() - started;
    const duration = reduced.matches ? 700 : 8000;
    const percent = Math.min(100, Math.round(elapsed / duration * 100));
    screen.querySelector('#bootFill').style.width = `${percent}%`;
    screen.querySelector('#bootPercent').textContent = `${String(percent).padStart(2, '0')}%`;
    let phase = phases[0];
    for (const item of phases) if (elapsed >= item.at) phase = item;
    screen.querySelector('#bootStatus').textContent = reduced.matches ? 'Interface prête' : phase.text;
    screen.querySelectorAll('.boot-console p').forEach((row, index) => {
      row.classList.toggle('line-ready', reduced.matches || elapsed >= [350, 1600, 2900][index]);
      row.classList.toggle('line-live', !reduced.matches && elapsed >= [1050, 2200, 3450][index] && elapsed < [2200, 3450, 4700][index]);
      if (index === 2) row.querySelector('em').textContent = elapsed >= duration ? 'PRÊT' : 'CHARGEMENT';
    });
    if (elapsed >= duration && (ready || elapsed >= 7000)) finish();
  }

  function run() {
    screen.hidden = false;
    screen.classList.remove('closing');
    void screen.offsetWidth;
    screen.classList.add('active');
    document.body.classList.add('booting');
    closing = false;
    started = Date.now();
    clearInterval(ticker);
    typeCipher();
    step();
    ticker = window.setInterval(step, 50);
  }

  screen.querySelector('#skipIntro')?.addEventListener('click', finish);
  window.MaviDashboardIntro = { run };
  window.MaviIntroReady = () => { ready = true; if (screen.classList.contains('active')) step(); };
})();
