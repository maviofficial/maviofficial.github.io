/* Mavi Arena — NahamCon CTF 2026 — Full interactive site */
(() => {
  'use strict';

  /* ---- I18N ---- */
  const T = {
    fr: {
      skip: 'Aller au contenu principal', homeBack: '⌂ Accueil Mavi', huntressBack: 'Huntress 2026',
      state: 'Archivé', routeNavAria: 'Navigation rapide', languageAria: 'Langue · Language · Idioma',
      kicker: 'MAVI ARENA · NAHAMCON CTF 2026', heroLine: 'Write-ups complets',
      lede: '44 challenges résolus sur 59. Crypto, Web, Forensics, Reverse, Pwn, OSINT, Mobile, Sherlock et Misc — chaque solution documentée, expliquée, reproductible.',
      statSolved: 'résolus', statTotal: 'challenges', statCats: 'catégories', statRate: 'taux de solve',
      actionExplore: 'Explorer les challenges ↓', actionOfficial: 'NahamCon officiel ↗',
      allCats: 'Tous', filterAll: 'Tous', filterSolved: 'Résolus', filterUnsolved: 'Non résolus',
      searchPlaceholder: 'Rechercher un challenge…',
      challengesTitle: 'Challenges', noResults: 'Aucun challenge ne correspond aux filtres.',
      progressKicker: 'PROGRESSION', progressTitle: 'Score par catégorie',
      footerHome: 'Accueil Mavi ↗', footerState: 'Archive complète',
      writeupLink: 'Lire le writeup', flagCopied: 'copié !', difficulty: 'Difficulté',
      resultsCount: '{n} challenge{s} affiché{s}',
    },
    en: {
      skip: 'Skip to main content', homeBack: '⌂ Mavi home', huntressBack: 'Huntress 2026',
      state: 'Archived', routeNavAria: 'Quick navigation', languageAria: 'Language · Langue · Idioma',
      kicker: 'MAVI ARENA · NAHAMCON CTF 2026', heroLine: 'Complete write-ups',
      lede: '44 challenges solved out of 59. Crypto, Web, Forensics, Reverse, Pwn, OSINT, Mobile, Sherlock and Misc — each solution documented, explained, reproducible.',
      statSolved: 'solved', statTotal: 'challenges', statCats: 'categories', statRate: 'solve rate',
      actionExplore: 'Explore challenges ↓', actionOfficial: 'NahamCon official ↗',
      allCats: 'All', filterAll: 'All', filterSolved: 'Solved', filterUnsolved: 'Unsolved',
      searchPlaceholder: 'Search a challenge…',
      challengesTitle: 'Challenges', noResults: 'No challenge matches the filters.',
      progressKicker: 'PROGRESSION', progressTitle: 'Score by category',
      footerHome: 'Mavi home ↗', footerState: 'Complete archive',
      writeupLink: 'Read the writeup', flagCopied: 'copied!', difficulty: 'Difficulty',
      resultsCount: '{n} challenge{s} shown',
    },
    pt: {
      skip: 'Ir para o conteúdo principal', homeBack: '⌂ Início Mavi', huntressBack: 'Huntress 2026',
      state: 'Arquivado', routeNavAria: 'Navegação rápida', languageAria: 'Idioma · Language · Langue',
      kicker: 'MAVI ARENA · NAHAMCON CTF 2026', heroLine: 'Write-ups completos',
      lede: '44 desafios resolvidos de 59. Crypto, Web, Forensics, Reverse, Pwn, OSINT, Mobile, Sherlock e Misc — cada solução documentada, explicada, reproduzível.',
      statSolved: 'resolvidos', statTotal: 'desafios', statCats: 'categorias', statRate: 'taxa de resolução',
      actionExplore: 'Explorar desafios ↓', actionOfficial: 'NahamCon oficial ↗',
      allCats: 'Todos', filterAll: 'Todos', filterSolved: 'Resolvidos', filterUnsolved: 'Não resolvidos',
      searchPlaceholder: 'Pesquisar um desafio…',
      challengesTitle: 'Desafios', noResults: 'Nenhum desafio corresponde aos filtros.',
      progressKicker: 'PROGRESSÃO', progressTitle: 'Pontuação por categoria',
      footerHome: 'Início Mavi ↗', footerState: 'Arquivo completo',
      writeupLink: 'Ler o writeup', flagCopied: 'copiado!', difficulty: 'Dificuldade',
      resultsCount: '{n} desafio{s} mostrado{s}',
    },
  };

  let lang = 'fr';
  try { lang = localStorage.getItem('mavi-language') || localStorage.getItem('mavi-lang') || 'fr'; } catch {}
  if (!T[lang]) lang = 'fr';

  function t(key) { return (T[lang] || T.fr)[key] || (T.fr)[key] || key; }

  function applyI18n() {
    const dict = T[lang] || T.fr;
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const v = dict[el.dataset.i18n]; if (v) el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => {
      const v = dict[el.dataset.i18nAria]; if (v) el.setAttribute('aria-label', v);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const v = dict[el.dataset.i18nPlaceholder]; if (v) el.placeholder = v;
    });
    document.querySelectorAll('[data-lang]').forEach(b =>
      b.setAttribute('aria-pressed', String(b.dataset.lang === lang))
    );
  }
  document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => {
    lang = b.dataset.lang;
    try { localStorage.setItem('mavi-language', lang); } catch {}
    applyI18n();
    document.dispatchEvent(new CustomEvent('mavi-language-change', { detail: { language: lang } }));
  }));

  /* ---- CATALOG ---- */
  let catalog = null;
  let activeCategory = 'all';
  let activeFilter = 'all';

  async function loadCatalog() {
    try {
      const r = await fetch('./catalog.json');
      catalog = await r.json();
      buildUI();
    } catch (e) {
      console.error('catalog load failed', e);
    }
  }

  /* ---- BUILD UI ---- */
  function buildUI() {
    if (!catalog) return;
    buildCategoryRibbon();
    renderChallenges();
    buildProgressBars();
    applyI18n();
    wireFilters();
  }

  /* Category ribbon */
  function buildCategoryRibbon() {
    const ribbon = document.getElementById('catRibbon');
    if (!ribbon) return;
    ribbon.innerHTML = '';
    const allBtn = makeEl('button', { type: 'button', class: 'cat-pill is-active', 'data-cat': 'all' });
    allBtn.textContent = t('allCats');
    const totalSolved = catalog.categories.reduce((s, c) => s + c.challenges.filter(ch => ch.solved).length, 0);
    const totalAll = catalog.categories.reduce((s, c) => s + c.challenges.length, 0);
    allBtn.innerHTML += ` <span class="cat-count">${totalSolved}/${totalAll}</span>`;
    ribbon.appendChild(allBtn);

    catalog.categories.forEach(cat => {
      const btn = makeEl('button', { type: 'button', class: 'cat-pill', 'data-cat': cat.id });
      const solved = cat.challenges.filter(ch => ch.solved).length;
      btn.innerHTML = `<span class="cat-icon">${cat.icon}</span> ${cat.name} <span class="cat-count">${solved}/${cat.challenges.length}</span>`;
      btn.style.setProperty('--pill-accent', cat.accent);
      ribbon.appendChild(btn);
    });
  }

  /* Challenges grid */
  function renderChallenges() {
    const grid = document.getElementById('challengesGrid');
    const empty = document.getElementById('emptyState');
    const counter = document.getElementById('resultsCount');
    if (!grid) return;
    grid.innerHTML = '';

    const query = (document.getElementById('searchInput')?.value || '').toLowerCase().trim();
    let cards = [];
    let delay = 0;

    catalog.categories.forEach(cat => {
      if (activeCategory !== 'all' && activeCategory !== cat.id) return;
      cat.challenges.forEach(ch => {
        if (activeFilter === 'solved' && !ch.solved) return;
        if (activeFilter === 'unsolved' && ch.solved) return;
        if (query) {
          const haystack = `${ch.name} ${ch.id} ${(ch.tags || []).join(' ')} ${cat.name}`.toLowerCase();
          if (!haystack.includes(query)) return;
        }
        const card = buildCard(ch, cat, delay);
        cards.push(card);
        grid.appendChild(card);
        delay += 30;
      });
    });

    if (empty) empty.hidden = cards.length > 0;
    if (counter) {
      const txt = t('resultsCount').replace('{n}', cards.length).replace(/\{s\}/g, cards.length > 1 ? 's' : '');
      counter.textContent = txt;
    }
  }

  function buildCard(ch, cat, delay) {
    const card = makeEl('div', { class: 'challenge-card', 'data-id': ch.id });
    card.style.setProperty('--card-accent', cat.accent);
    card.style.animationDelay = `${delay}ms`;

    const header = makeEl('div', { class: 'card-header' });
    const title = makeEl('div', { class: 'card-title' });
    if (ch.solved) {
      const a = makeEl('a', { href: `./writeups/#${ch.id}` });
      a.textContent = ch.name;
      title.appendChild(a);
    } else {
      title.textContent = ch.name;
    }
    const status = makeEl('div', { class: 'card-status' });
    if (ch.solved) {
      status.innerHTML = '<span class="solved" title="Résolu">✓</span>';
    } else {
      status.innerHTML = '<span class="unsolved" title="Non résolu">✗</span>';
    }
    header.append(title, status);

    const meta = makeEl('div', { class: 'card-meta' });
    const catBadge = makeEl('span', { class: 'card-category' });
    catBadge.innerHTML = `<span class="cat-emoji">${cat.icon}</span> ${cat.name}`;
    catBadge.style.borderColor = cat.accent;
    catBadge.style.color = cat.accent;
    meta.appendChild(catBadge);

    const diff = makeEl('div', { class: 'card-difficulty', title: `${t('difficulty')}: ${ch.difficulty}/5` });
    for (let i = 1; i <= 5; i++) {
      const dot = makeEl('span', { class: 'dot' + (i <= ch.difficulty ? ' filled' : '') });
      diff.appendChild(dot);
    }
    meta.appendChild(diff);

    const tags = makeEl('div', { class: 'card-tags' });
    (ch.tags || []).forEach(tg => {
      const span = makeEl('span', { class: 'tag' });
      span.textContent = tg;
      tags.appendChild(span);
    });

    card.append(header, meta);

    if (ch.solved && ch.flag) {
      const flagEl = makeEl('div', { class: 'card-flag', tabindex: '0', role: 'button', 'aria-label': 'Copier le flag' });
      flagEl.textContent = ch.flag;
      flagEl.addEventListener('click', () => copyFlag(flagEl, ch.flag));
      card.appendChild(flagEl);
    }
    if (ch.solved && ch.flags) {
      ch.flags.forEach(f => {
        const flagEl = makeEl('div', { class: 'card-flag', tabindex: '0', role: 'button' });
        flagEl.textContent = f;
        flagEl.addEventListener('click', () => copyFlag(flagEl, f));
        card.appendChild(flagEl);
      });
    }
    if (ch.solved && ch.flagCount) {
      const flagEl = makeEl('div', { class: 'card-flag' });
      flagEl.textContent = `${ch.flagCount} flags`;
      card.appendChild(flagEl);
    }

    card.appendChild(tags);

    if (ch.solved) {
      const link = makeEl('a', { class: 'card-writeup-link', href: `./writeups/#${ch.id}` });
      link.innerHTML = `${t('writeupLink')} <span class="arrow">→</span>`;
      card.appendChild(link);
    }

    return card;
  }

  function copyFlag(el, flag) {
    navigator.clipboard.writeText(flag).then(() => {
      el.classList.add('copied');
      setTimeout(() => el.classList.remove('copied'), 1500);
    }).catch(() => {});
  }

  /* Progress bars */
  function buildProgressBars() {
    const container = document.getElementById('progressBars');
    if (!container) return;
    container.innerHTML = '';
    catalog.categories.forEach(cat => {
      const solved = cat.challenges.filter(ch => ch.solved).length;
      const total = cat.challenges.length;
      const pct = total > 0 ? Math.round(solved / total * 100) : 0;

      const item = makeEl('div', { class: 'progress-item' });
      item.innerHTML = `
        <div class="progress-item-head">
          <span class="cat-name">${cat.icon} ${cat.name}</span>
          <span class="cat-score">${solved}/${total}</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:0%;background:${cat.accent}"></div>
        </div>`;
      container.appendChild(item);

      requestAnimationFrame(() => {
        setTimeout(() => {
          const fill = item.querySelector('.progress-fill');
          if (fill) fill.style.width = pct + '%';
        }, 200);
      });
    });
  }

  /* ---- FILTERS ---- */
  function wireFilters() {
    document.getElementById('catRibbon')?.addEventListener('click', e => {
      const btn = e.target.closest('.cat-pill');
      if (!btn) return;
      document.querySelectorAll('.cat-pill').forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      activeCategory = btn.dataset.cat;
      renderChallenges();
    });

    document.querySelectorAll('.toggle-btn[data-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.toggle-btn[data-filter]').forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        activeFilter = btn.dataset.filter;
        renderChallenges();
      });
    });

    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      let debounce;
      searchInput.addEventListener('input', () => {
        clearTimeout(debounce);
        debounce = setTimeout(() => renderChallenges(), 150);
      });
    }
  }

  /* ---- UTILS ---- */
  function makeEl(tag, attrs) {
    const el = document.createElement(tag);
    if (attrs) Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    return el;
  }

  /* ---- INIT ---- */
  applyI18n();
  loadCatalog();
})();
