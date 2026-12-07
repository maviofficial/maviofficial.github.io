/* Mavi Arena — TryHackMe landing: FR / EN / PT switch (shared 'mavi-language' preference). */
(() => {
  'use strict';
  const translations = {
    fr: {
      skip: 'Aller au contenu principal', homeBack: '⌂ Accueil Mavi', state: 'En préparation', routeNavAria: 'Navigation rapide', languageAria: 'Langue · Language · Idioma',
      kicker: 'MAVI ARENA · TRYHACKME', heroLine: 'Le Cyber Range',
      lede: 'Rooms, parcours et machines de laboratoire : l’espace où je documenterai ma pratique TryHackMe.',
      soon: 'Bientôt disponible', soonNote: 'Write-ups en préparation', soonShort: 'Bientôt',
      actionHome: 'Retour à Mavi', actionOfficial: 'Découvrir TryHackMe ↗',
      rangeCaption: 'CYBER RANGE · LAB', rangeState: 'EN ATTENTE',
      planKicker: 'CE QUI ARRIVE ICI', planTitle: 'Un carnet de pratique, room par room',
      p1Title: 'Rooms', p1Text: 'Les rooms suivies, avec le concept travaillé et la méthode retenue.',
      p2Title: 'Parcours', p2Text: 'Les learning paths qui structurent la progression, étape après étape.',
      p3Title: 'Write-ups', p3Text: 'Des analyses relues, publiées dans le respect des règles de partage de chaque room.',
      footerHome: 'Accueil Mavi ↗', footerState: 'Espace en préparation',
    },
    en: {
      skip: 'Skip to main content', homeBack: '⌂ Mavi home', state: 'In preparation', routeNavAria: 'Quick navigation', languageAria: 'Language · Langue · Idioma',
      kicker: 'MAVI ARENA · TRYHACKME', heroLine: 'The Cyber Range',
      lede: 'Rooms, learning paths and lab machines: the space where I will document my TryHackMe practice.',
      soon: 'Coming soon', soonNote: 'Write-ups in preparation', soonShort: 'Soon',
      actionHome: 'Back to Mavi', actionOfficial: 'Discover TryHackMe ↗',
      rangeCaption: 'CYBER RANGE · LAB', rangeState: 'STANDING BY',
      planKicker: 'WHAT WILL LIVE HERE', planTitle: 'A practice notebook, room by room',
      p1Title: 'Rooms', p1Text: 'The rooms I work through, with the concept practised and the method kept.',
      p2Title: 'Learning paths', p2Text: 'The paths that structure the progression, one step after another.',
      p3Title: 'Write-ups', p3Text: 'Reviewed analyses, published within each room’s sharing rules.',
      footerHome: 'Mavi home ↗', footerState: 'Space in preparation',
    },
    pt: {
      skip: 'Ir para o conteúdo principal', homeBack: '⌂ Início Mavi', state: 'Em preparação', routeNavAria: 'Navegação rápida', languageAria: 'Idioma · Language · Langue',
      kicker: 'MAVI ARENA · TRYHACKME', heroLine: 'O Cyber Range',
      lede: 'Rooms, percursos e máquinas de laboratório: o espaço onde vou documentar a minha prática no TryHackMe.',
      soon: 'Brevemente disponível', soonNote: 'Write-ups em preparação', soonShort: 'Em breve',
      actionHome: 'Voltar à Mavi', actionOfficial: 'Descobrir o TryHackMe ↗',
      rangeCaption: 'CYBER RANGE · LAB', rangeState: 'EM ESPERA',
      planKicker: 'O QUE VAI ESTAR AQUI', planTitle: 'Um caderno de prática, room a room',
      p1Title: 'Rooms', p1Text: 'As rooms que sigo, com o conceito trabalhado e o método retido.',
      p2Title: 'Percursos', p2Text: 'Os learning paths que estruturam a progressão, passo a passo.',
      p3Title: 'Write-ups', p3Text: 'Análises revistas, publicadas dentro das regras de partilha de cada room.',
      footerHome: 'Início Mavi ↗', footerState: 'Espaço em preparação',
    },
  };
  let lang = 'fr';
  try { lang = localStorage.getItem('mavi-language') || localStorage.getItem('mavi-lang') || 'fr'; } catch { /* default */ }
  if (!translations[lang]) lang = 'fr';
  function apply() {
    const t = translations[lang];
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => { const v = t[el.dataset.i18n]; if (v) el.textContent = v; });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => { const v = t[el.dataset.i18nAria]; if (v) el.setAttribute('aria-label', v); });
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
