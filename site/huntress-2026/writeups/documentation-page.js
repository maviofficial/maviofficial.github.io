(() => {
  const copy = window.MaviDocumentationCopy || {};
  const root = document.body;
  const sectionIds = ['doc-loop','doc-systems','doc-arena','doc-homebase','doc-days','doc-modes','doc-timers','doc-game-master','doc-pairing','doc-challenge','doc-artefacts','doc-automation','doc-scoring','doc-team','doc-safety','doc-rules'];
  const pageCopy = {
    fr:{title:'Documentation CTF',kicker:'RÉFÉRENCE · HOMEBASE · GAME MASTER',subtitle:'Le cadre de travail partagé au début du parcours, accessible sur une page dédiée pendant l’analyse.',readOnly:'LECTURE SEULE',archive:'archive locale',guide:'GUIDE RAPIDE',guideTitle:'Une carte pour tout le parcours',guideText:'Commence par la boucle du CTF, puis garde le Game Master et les règles à portée de main.',contents:'SOMMAIRE',groups:['COMMENCER','PROGRESSER','OPÉRER','PRÉSERVER'],mobileLabel:'NAVIGATION',mobileTitle:'Parcourir les 16 sections',mode:'MODE D’EMPLOI',readingTitle:'De la liste des défis au score.',readingText:'Cette page rassemble les repères opérationnels du concours. Utilise le sommaire pour entrer directement au bon endroit, puis reviens ici pour changer de chapitre.',back:'Retour aux writeups',footer:'Archive locale · lecture seule',skip:'Aller au contenu principal',brandAria:'Mavi Arena, accueil',languageAria:'Langue · Language · Idioma',indexAria:'Sommaire de la documentation',mobileIndexAria:'Sommaire mobile',homeAria:'Retour au dashboard'},
    en:{title:'CTF Documentation',kicker:'REFERENCE · HOMEBASE · GAME MASTER',subtitle:'The shared working framework introduced at the start of the journey, available on a dedicated page during analysis.',readOnly:'READ ONLY',archive:'local archive',guide:'QUICK GUIDE',guideTitle:'One map for the whole journey',guideText:'Start with the CTF loop, then keep the Game Master and competition rules close at hand.',contents:'CONTENTS',groups:['START','PROGRESS','OPERATE','PRESERVE'],mobileLabel:'NAVIGATION',mobileTitle:'Browse the 16 sections',mode:'HOW TO USE THIS',readingTitle:'From challenge list to score.',readingText:'This page gathers the event’s operational reference. Use the index to jump to the right place, then return here to choose another chapter.',back:'Back to writeups',footer:'Local archive · read only',skip:'Skip to main content',brandAria:'Mavi Arena, home',languageAria:'Language · Langue · Idioma',indexAria:'Documentation contents',mobileIndexAria:'Mobile contents',homeAria:'Back to dashboard'},
    pt:{title:'Documentação CTF',kicker:'REFERÊNCIA · HOMEBASE · GAME MASTER',subtitle:'O enquadramento de trabalho partilhado no início do percurso, disponível numa página dedicada durante a análise.',readOnly:'SOMENTE LEITURA',archive:'arquivo local',guide:'GUIA RÁPIDO',guideTitle:'Um mapa para todo o percurso',guideText:'Começa pelo ciclo do CTF e mantém o Game Master e as regras da competição por perto.',contents:'ÍNDICE',groups:['COMEÇAR','PROGREDIR','OPERAR','PRESERVAR'],mobileLabel:'NAVEGAÇÃO',mobileTitle:'Percorrer as 16 secções',mode:'COMO UTILIZAR',readingTitle:'Da lista de desafios à pontuação.',readingText:'Esta página reúne a referência operacional do evento. Usa o índice para saltar para o local certo e volta aqui para escolher outro capítulo.',back:'Voltar aos writeups',footer:'Arquivo local · somente leitura',skip:'Ir para o conteúdo principal',brandAria:'Mavi Arena, início',languageAria:'Idioma · Language · Langue',indexAria:'Índice da documentação',mobileIndexAria:'Índice móvel',homeAria:'Voltar ao dashboard'}
  };
  const originalSections = Object.fromEntries(sectionIds.map(id => [id, document.getElementById(id)?.innerHTML || '']));
  const originalNav = [...document.querySelectorAll('.docs-index a')].map(anchor => anchor.textContent.replace(/^\d+/, '').trim());
  let activeLanguage = (() => { try { return localStorage.getItem('mavi-language') || 'fr'; } catch { return 'fr'; } })();
  if (!pageCopy[activeLanguage]) activeLanguage = 'fr';
  const currentCopy = () => pageCopy[activeLanguage];
  const localizedDocumentation = () => activeLanguage === 'fr' ? { sections: originalSections, nav: originalNav } : (copy[activeLanguage] || copy.en);
  const setText = (selector, value) => { document.querySelectorAll(selector).forEach((element, index) => { element.textContent = Array.isArray(value) ? (value[index] ?? value[0] ?? '') : value; }); };
  function setNavLabel(anchor, label) {
    const number = anchor.querySelector('span');
    if (!number) return;
    [...anchor.childNodes].filter(node => node.nodeType === Node.TEXT_NODE).forEach(node => node.remove());
    anchor.append(document.createTextNode(label));
  }
  function setActive(sectionId) {
    document.querySelectorAll('.docs-index a,.docs-mobile-links a').forEach(link => {
      const active = link.getAttribute('href') === `#${sectionId}`;
      if (active) link.setAttribute('aria-current','location'); else link.removeAttribute('aria-current');
    });
    const index = Math.max(0, sectionIds.indexOf(sectionId));
    const progress = document.getElementById('documentationProgress');
    if (progress) progress.textContent = `${String(index + 1).padStart(2,'0')} / ${sectionIds.length}`;
  }
  function render() {
    const t = currentCopy(), docs = localizedDocumentation();
    document.documentElement.lang = activeLanguage;
    document.title = `${t.title} — Mavi | Huntress CTF 2026`;
    setText('.docs-skip', t.skip);
    document.querySelector('.docs-brand')?.setAttribute('aria-label', t.brandAria);
    document.querySelector('.language-switch')?.setAttribute('aria-label', t.languageAria);
    document.querySelector('.docs-index')?.setAttribute('aria-label', t.indexAria);
    document.querySelector('.docs-mobile-links')?.setAttribute('aria-label', t.mobileIndexAria);
    document.querySelector('.docs-home')?.setAttribute('aria-label', t.homeAria);
    setText('#documentationTitle,.docs-breadcrumb strong', t.title);
    setText('#documentationKicker', t.kicker);
    setText('#documentationSubtitle', t.subtitle);
    setText('#documentationReadOnly', t.readOnly);
    document.querySelectorAll('.docs-hero-meta small').forEach((element, index) => { if (index === 0) element.textContent = activeLanguage === 'fr' ? 'sections' : activeLanguage === 'pt' ? 'secções' : 'sections'; if (index === 1) element.textContent = t.archive; });
    setText('.docs-sidebar-card .eyebrow', t.guide);
    setText('.docs-sidebar-card strong', t.guideTitle);
    setText('.docs-sidebar-card p', t.guideText);
    setText('.docs-index-head .eyebrow', t.contents);
    setText('.docs-index-label', t.groups);
    setText('.docs-mobile-index summary small', t.mobileLabel);
    setText('.docs-mobile-index summary strong', t.mobileTitle);
    setText('.docs-reading-intro .eyebrow', t.mode);
    setText('.docs-reading-intro h2', t.readingTitle);
    setText('.docs-reading-intro p', t.readingText);
    setText('.docs-back span:last-child', t.back);
    setText('.docs-footer span', t.footer);
    document.querySelector('.docs-back')?.setAttribute('aria-label', t.back);
    const footerBack = document.querySelector('.docs-footer a');
    if (footerBack) { footerBack.textContent = `← ${t.back}`; footerBack.setAttribute('aria-label', t.back); }
    document.querySelectorAll('.language-switch button').forEach(button => { const active = button.dataset.lang === activeLanguage; button.setAttribute('aria-pressed', String(active)); button.classList.toggle('active', active); });
    document.querySelectorAll('.docs-article section[id]').forEach(section => { const html = docs.sections?.[section.id]; if (html) section.innerHTML = html; });
    document.querySelectorAll('.docs-index a').forEach((anchor, index) => { const label = docs.nav?.[index]; if (label) setNavLabel(anchor, label); });
    document.querySelectorAll('.docs-mobile-links a').forEach((anchor, index) => { const label = docs.nav?.[index]; if (label) setNavLabel(anchor, label); });
    setActive(location.hash ? location.hash.slice(1) : sectionIds[0]);
  }
  document.querySelectorAll('[data-lang]').forEach(button => button.addEventListener('click', () => {
    if (!pageCopy[button.dataset.lang]) return;
    activeLanguage = button.dataset.lang;
    try { localStorage.setItem('mavi-language', activeLanguage); } catch { /* Keep the selected language for this visit. */ }
    render();
  }));
  document.querySelectorAll('.docs-index a,.docs-mobile-links a').forEach(link => link.addEventListener('click', () => {
    setActive(link.hash.slice(1));
    link.closest('details')?.removeAttribute('open');
  }));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) setActive(entry.target.id); }), { rootMargin:'-18% 0px -68% 0px', threshold:0 });
    document.querySelectorAll('.docs-article section[id]').forEach(section => observer.observe(section));
  }
  window.addEventListener('hashchange', () => setActive(location.hash.slice(1) || sectionIds[0]));
  render();
})();
