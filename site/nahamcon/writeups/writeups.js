/* === NahamCon Writeup Viewer — writeups.js === */
(function () {
  'use strict';

  /* ── i18n ── */
  const T = {
    fr: {
      splashSub: 'Choisis un challenge dans le panneau latéral pour lire le write-up.',
      backToArena: '← Retour à l\'arène',
      noWriteup: 'Pas encore de write-up pour ce challenge.',
      noWriteupHint: 'Le write-up sera publié prochainement.',
      flag: 'FLAG',
      copy: 'Copier',
      copied: 'Copié !',
      unsolved: 'Non résolu',
      solved: 'Résolu',
      filter: 'Filtrer…',
      writeupsAvailable: 'write-ups disponibles',
      challengesSolved: 'challenges résolus',
    },
    en: {
      splashSub: 'Pick a challenge from the sidebar to read the write-up.',
      backToArena: '← Back to the arena',
      noWriteup: 'No write-up yet for this challenge.',
      noWriteupHint: 'The write-up will be published soon.',
      flag: 'FLAG',
      copy: 'Copy',
      copied: 'Copied!',
      unsolved: 'Unsolved',
      solved: 'Solved',
      filter: 'Filter…',
      writeupsAvailable: 'write-ups available',
      challengesSolved: 'challenges solved',
    },
    pt: {
      splashSub: 'Escolhe um desafio no painel lateral para ler o write-up.',
      backToArena: '← Voltar à arena',
      noWriteup: 'Ainda sem write-up para este desafio.',
      noWriteupHint: 'O write-up será publicado em breve.',
      flag: 'FLAG',
      copy: 'Copiar',
      copied: 'Copiado!',
      unsolved: 'Não resolvido',
      solved: 'Resolvido',
      filter: 'Filtrar…',
      writeupsAvailable: 'write-ups disponíveis',
      challengesSolved: 'desafios resolvidos',
    },
  };
  let lang = localStorage.getItem('mavi-language') || 'fr';
  if (!T[lang]) lang = 'fr';
  function t(k) { return (T[lang] || T.fr)[k] || (T.fr)[k] || k; }

  /* ── state ── */
  let catalog = null;
  let writeups = null;
  let challengeMap = {};
  let currentId = null;

  /* ── markdown renderer (lightweight) ── */
  function md(src) {
    if (!src) return '';
    const lines = src.split('\n');
    const out = [];
    let inCode = false, codeLang = '', codeLines = [];
    let inList = false, listType = '';

    function closeList() {
      if (inList) { out.push(listType === 'ol' ? '</ol>' : '</ul>'); inList = false; }
    }

    function inline(s) {
      s = s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
      s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
      s = s.replace(/\*(.+?)\*/g, '<em>$1</em>');
      s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
      return s;
    }

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      if (inCode) {
        if (line.startsWith('```')) {
          const escaped = codeLines.join('\n').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
          const tag = codeLang ? `<span class="lang-tag">${codeLang}</span>` : '';
          out.push(`<pre>${tag}<code>${escaped}</code></pre>`);
          inCode = false; codeLines = []; codeLang = '';
        } else {
          codeLines.push(line);
        }
        continue;
      }

      if (line.startsWith('```')) {
        closeList();
        inCode = true;
        codeLang = line.slice(3).trim();
        continue;
      }

      if (line.startsWith('---') && line.trim().replace(/-/g, '') === '') {
        closeList();
        out.push('<hr>');
        continue;
      }

      const hMatch = line.match(/^(#{1,4})\s+(.+)/);
      if (hMatch) {
        closeList();
        const level = hMatch[1].length;
        out.push(`<h${level}>${inline(hMatch[2])}</h${level}>`);
        continue;
      }

      if (line.startsWith('> ')) {
        closeList();
        out.push(`<blockquote>${inline(line.slice(2))}</blockquote>`);
        continue;
      }

      const ulMatch = line.match(/^[-*]\s+(.+)/);
      if (ulMatch) {
        if (!inList || listType !== 'ul') { closeList(); out.push('<ul>'); inList = true; listType = 'ul'; }
        out.push(`<li>${inline(ulMatch[1])}</li>`);
        continue;
      }

      const olMatch = line.match(/^\d+\.\s+(.+)/);
      if (olMatch) {
        if (!inList || listType !== 'ol') { closeList(); out.push('<ol>'); inList = true; listType = 'ol'; }
        out.push(`<li>${inline(olMatch[1])}</li>`);
        continue;
      }

      if (line.trim() === '') {
        closeList();
        continue;
      }

      closeList();
      out.push(`<p>${inline(line)}</p>`);
    }
    closeList();
    if (inCode) {
      const escaped = codeLines.join('\n').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      out.push(`<pre><code>${escaped}</code></pre>`);
    }
    return out.join('\n');
  }

  /* ── build sidebar ── */
  function buildSidebar() {
    const nav = document.getElementById('sidebar-nav');
    if (!catalog || !nav) return;
    nav.innerHTML = '';

    const cats = catalog.categories || [];
    cats.forEach(cat => {
      const group = document.createElement('div');
      group.className = 'nav-group';

      const accent = cat.accent || '#FCD34D';
      const solvedCount = cat.challenges.filter(c => c.solved).length;
      const head = document.createElement('div');
      head.className = 'nav-group-head';
      head.innerHTML = `
        <span class="cat-dot" style="background:${accent}"></span>
        <span>${cat.name}</span>
        <span class="cat-count">${solvedCount}/${cat.challenges.length}</span>
      `;
      group.appendChild(head);

      cat.challenges.forEach(ch => {
        const item = document.createElement('a');
        item.className = 'nav-item';
        item.dataset.id = ch.id;
        item.href = `#${ch.id}`;

        const diffDots = Array.from({ length: 5 }, (_, i) =>
          `<span${i < ch.difficulty ? ` class="on" style="background:${accent}"` : ''}></span>`
        ).join('');

        item.innerHTML = `
          <span class="solve-dot ${ch.solved ? 'solved' : 'unsolved'}"></span>
          <span class="nav-label">${ch.name}</span>
          <span class="diff-dots">${diffDots}</span>
        `;
        item.addEventListener('click', e => {
          e.preventDefault();
          showWriteup(ch.id);
          window.location.hash = ch.id;
          if (window.innerWidth <= 800) closeSidebar();
        });
        group.appendChild(item);
        challengeMap[ch.id] = { ...ch, category: cat.name, catIcon: cat.icon, accent };
      });

      nav.appendChild(group);
    });
  }

  /* ── build splash stats ── */
  function buildSplashStats() {
    const el = document.getElementById('splash-stats');
    if (!el || !catalog) return;
    const wuCount = writeups ? Object.keys(writeups).length : 0;
    el.innerHTML = `
      <div><span class="stat-val">${wuCount}</span>${t('writeupsAvailable')}</div>
      <div><span class="stat-val">${catalog.stats.solved}/${catalog.stats.totalChallenges}</span>${t('challengesSolved')}</div>
    `;
  }

  /* ── show writeup ── */
  function showWriteup(id) {
    const container = document.getElementById('writeup-content');
    const ch = challengeMap[id];
    if (!ch) return;
    currentId = id;

    document.querySelectorAll('.nav-item').forEach(el => {
      el.classList.toggle('active', el.dataset.id === id);
    });

    document.title = `${ch.name} — NahamCon CTF 2026`;

    const diffDots = Array.from({ length: 5 }, (_, i) =>
      `<span${i < ch.difficulty ? ` class="on" style="background:${ch.accent}"` : ''}></span>`
    ).join('');

    const tags = (ch.tags || []).map(tag => `<span>${tag}</span>`).join('');

    let flagBanner = '';
    if (ch.solved && ch.flag) {
      flagBanner = `
        <div class="writeup-flag-banner">
          <span class="flag-label">${t('flag')}</span>
          <code>${ch.flag}</code>
          <button class="copy-flag-btn" data-flag="${ch.flag}">${t('copy')}</button>
        </div>`;
    } else if (!ch.solved) {
      flagBanner = `
        <div class="writeup-flag-banner unsolved">
          <span class="flag-label">${t('unsolved')}</span>
        </div>`;
    }

    const mdContent = writeups ? writeups[id] : null;
    let body = '';
    if (mdContent) {
      body = `<div class="writeup-body">${md(mdContent)}</div>`;
    } else {
      body = `
        <div class="no-writeup">
          <div class="nw-icon">📝</div>
          <p><strong>${t('noWriteup')}</strong></p>
          <p>${t('noWriteupHint')}</p>
        </div>`;
    }

    container.innerHTML = `
      <article>
        <div class="writeup-header">
          <div class="writeup-breadcrumb">
            <a href="../">NahamCon CTF 2026</a> / ${ch.category} / ${ch.name}
          </div>
          <h1 class="writeup-title">${ch.name}</h1>
          <div class="writeup-meta">
            <span class="writeup-cat-badge" style="color:${ch.accent}; border-color:${ch.accent}">
              ${ch.catIcon || '🔒'} ${ch.category}
            </span>
            <span class="writeup-diff">${diffDots}</span>
            ${ch.solved ? `<span style="color:#22c55e">✔ ${t('solved')}</span>` : `<span style="color:var(--nc-signal)">✗ ${t('unsolved')}</span>`}
          </div>
          ${tags ? `<div class="writeup-tags">${tags}</div>` : ''}
          ${flagBanner}
        </div>
        ${body}
      </article>`;

    container.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ── clipboard (event delegation, CSP-safe) ── */
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('.copy-flag-btn');
    if (!btn) return;
    const flag = btn.dataset.flag;
    if (!flag) return;
    navigator.clipboard.writeText(flag).then(() => {
      btn.textContent = t('copied');
      setTimeout(() => { btn.textContent = t('copy'); }, 1500);
    });
  });

  /* ── sidebar toggle (mobile) ── */
  function closeSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebar').classList.add('collapsed');
  }

  function setupToggle() {
    const btn = document.getElementById('sidebar-toggle');
    const sidebar = document.getElementById('sidebar');
    if (!btn) return;
    btn.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      sidebar.classList.toggle('collapsed');
    });
  }

  /* ── search filter ── */
  function setupSearch() {
    const input = document.getElementById('sidebar-search');
    if (!input) return;
    input.addEventListener('input', () => {
      const q = input.value.toLowerCase().trim();
      document.querySelectorAll('.nav-item').forEach(item => {
        const label = item.querySelector('.nav-label');
        const show = !q || (label && label.textContent.toLowerCase().includes(q));
        item.style.display = show ? '' : 'none';
      });
      document.querySelectorAll('.nav-group').forEach(group => {
        const visible = group.querySelectorAll('.nav-item:not([style*="display: none"])');
        group.style.display = visible.length ? '' : 'none';
      });
    });
  }

  /* ── i18n apply ── */
  function applyI18n() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      const val = t(key);
      if (val) el.textContent = val;
    });
    const search = document.getElementById('sidebar-search');
    if (search) search.placeholder = t('filter');
  }

  /* ── hash routing ── */
  function routeFromHash() {
    const id = window.location.hash.slice(1);
    if (id && challengeMap[id]) showWriteup(id);
  }

  /* ── init ── */
  async function init() {
    applyI18n();
    setupToggle();
    setupSearch();

    try {
      const cb = `v=${Date.now()}`;
      const [catRes, wuRes] = await Promise.all([
        fetch(`../catalog.json?${cb}`),
        fetch(`./writeup-content.json?${cb}`),
      ]);
      catalog = await catRes.json();
      writeups = await wuRes.json();
    } catch (e) {
      console.error('Failed to load data', e);
      return;
    }

    buildSidebar();
    buildSplashStats();
    routeFromHash();

    window.addEventListener('hashchange', routeFromHash);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
