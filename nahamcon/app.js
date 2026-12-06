/* Mavi Arena — NahamCon landing: FR / EN / PT switch (shared 'mavi-language' preference). */
(() => {
  'use strict';
  const translations = {
    fr: {
      skip: 'Aller au contenu principal', homeBack: '⌂ Accueil Mavi', state: 'Canal en attente',
      kicker: 'MAVI ARENA · ARCHIVES CTF', heroLine: 'Transmission interceptée',
      lede: 'Les archives de mes participations au NahamCon CTF : challenges, énigmes et write-ups, décodés un par un.',
      soon: 'Bientôt disponible', soonNote: 'Write-ups en cours de décodage', soonShort: 'Bientôt',
      actionHome: 'Retour à Mavi', actionOfficial: 'Découvrir NahamCon ↗', sealState: 'EN ÉCOUTE',
      planKicker: 'FRÉQUENCES À VENIR', planTitle: 'Ce que ce canal diffusera',
      p1Title: 'Éditions', p1Text: 'Chaque édition du CTF à laquelle j’ai participé, avec son contexte.',
      p2Title: 'Challenges', p2Text: 'Les catégories et énigmes rencontrées, du web au reverse en passant par la forensics.',
      p3Title: 'Write-ups', p3Text: 'Des analyses relues, publiées après la compétition et dans le respect de ses règles.',
      footerHome: 'Accueil Mavi ↗', footerState: 'Canal en préparation',
    },
    en: {
      skip: 'Skip to main content', homeBack: '⌂ Mavi home', state: 'Channel standing by',
      kicker: 'MAVI ARENA · CTF ARCHIVES', heroLine: 'Intercepted transmission',
      lede: 'The archive of my NahamCon CTF runs: challenges, puzzles and write-ups, decoded one by one.',
      soon: 'Coming soon', soonNote: 'Write-ups being decoded', soonShort: 'Soon',
      actionHome: 'Back to Mavi', actionOfficial: 'Discover NahamCon ↗', sealState: 'LISTENING',
      planKicker: 'UPCOMING FREQUENCIES', planTitle: 'What this channel will broadcast',
      p1Title: 'Editions', p1Text: 'Each edition of the CTF I took part in, with its context.',
      p2Title: 'Challenges', p2Text: 'The categories and puzzles met along the way, from web to reverse and forensics.',
      p3Title: 'Write-ups', p3Text: 'Reviewed analyses, published after the competition and within its rules.',
      footerHome: 'Mavi home ↗', footerState: 'Channel in preparation',
    },
    pt: {
      skip: 'Ir para o conteúdo principal', homeBack: '⌂ Início Mavi', state: 'Canal em espera',
      kicker: 'MAVI ARENA · ARQUIVOS CTF', heroLine: 'Transmissão intercetada',
      lede: 'O arquivo das minhas participações no NahamCon CTF: desafios, enigmas e write-ups, descodificados um a um.',
      soon: 'Brevemente disponível', soonNote: 'Write-ups em descodificação', soonShort: 'Em breve',
      actionHome: 'Voltar à Mavi', actionOfficial: 'Descobrir o NahamCon ↗', sealState: 'À ESCUTA',
      planKicker: 'FREQUÊNCIAS A CAMINHO', planTitle: 'O que este canal vai transmitir',
      p1Title: 'Edições', p1Text: 'Cada edição do CTF em que participei, com o seu contexto.',
      p2Title: 'Desafios', p2Text: 'As categorias e enigmas encontrados, do web ao reverse, passando pela forensics.',
      p3Title: 'Write-ups', p3Text: 'Análises revistas, publicadas depois da competição e dentro das suas regras.',
      footerHome: 'Início Mavi ↗', footerState: 'Canal em preparação',
    },
  };
  let lang = 'fr';
  try { lang = localStorage.getItem('mavi-language') || localStorage.getItem('mavi-lang') || 'fr'; } catch { /* default */ }
  if (!translations[lang]) lang = 'fr';
  function apply() {
    const t = translations[lang];
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => { const v = t[el.dataset.i18n]; if (v) el.textContent = v; });
    document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  }
  document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => {
    lang = b.dataset.lang;
    try { localStorage.setItem('mavi-language', lang); } catch { /* this visit only */ }
    apply();
    document.dispatchEvent(new CustomEvent('mavi-language-change', { detail: { language: lang } }));
  }));
  apply();
})();
