(() => {
  const byId = id => document.getElementById(id);
  const create = (tag, className, value) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (value !== undefined) element.textContent = value;
    return element;
  };
  const slug = decodeURIComponent(location.pathname.split('/').filter(Boolean).at(-1) || '');

  function addSection(container, title, paragraphs, bullets, badge) {
    if (!title || (!(paragraphs || []).length && !(bullets || []).length)) return;
    const section = create('section');
    const heading = create('div', 'project-section-heading');
    heading.append(create('h2', '', title));
    if (badge) heading.append(create('span', 'project-evidence-level', badge));
    section.append(heading);
    (paragraphs || []).forEach(paragraph => section.append(create('p', '', paragraph)));
    if (bullets?.length) {
      const list = create('ul');
      bullets.forEach(item => list.append(create('li', '', item)));
      section.append(list);
    }
    container.append(section);
  }

  function setMeta(selector, value) {
    const element = document.querySelector(selector);
    if (element) element.setAttribute('content', value);
  }

  function applyProjectPalette(source, archive) {
    const familyId = source.familyIds?.[0] || source.family;
    const family = (archive.families || []).find(entry => entry.id === familyId);
    const accent = family?.accent || '#a9ff70';
    const soft = family?.secondary || accent;
    const target = document.querySelector('.project-detail-page') || document.documentElement;
    target.style.setProperty('--project-accent', accent);
    target.style.setProperty('--project-accent-soft', soft);
    document.documentElement.dataset.projectPalette = familyId || 'default';
  }

  function render(source, archive, animate = true) {
    const project = window.MaviSiteI18n?.project(source) || source;
    applyProjectPalette(source, archive);
    document.title = `${project.title} — Mavi`;
    setMeta('meta[name="description"]', project.summary);
    setMeta('meta[property="og:title"]', `${project.title} — Mavi`);
    setMeta('meta[property="og:description"]', project.summary);
    byId('breadcrumbTitle').textContent = project.title;
    byId('projectEyebrow').replaceChildren(document.createTextNode(`${project.eyebrow || 'PROJECT FILE'} `), Object.assign(create('span'), { textContent: '·' }), document.createTextNode(` ${project.kind.toUpperCase()}`));
    byId('projectTitle').textContent = project.title;
    byId('projectSummary').textContent = project.summary;
    byId('projectState').textContent = project.state;

    const quickActions = byId('projectQuickActions');
    quickActions.replaceChildren();
    quickActions.hidden = true;

    const categories = byId('projectCategories');
    categories.replaceChildren();
    const familyId = project.familyIds?.[0] || project.family;
    const familyKey = `tree.family.${familyId}`;
    const familyLink = create('a', '', window.MaviSiteI18n?.t(familyKey) || project.family);
    familyLink.href = `projects/?family=${encodeURIComponent(familyId)}`;
    categories.append(familyLink);
    const groupId = project.groupIds?.[0] || project.topic;
    const topicLink = create('a', '', window.MaviSiteI18n?.category(groupId) || groupId);
    topicLink.href = `projects/?family=${encodeURIComponent(familyId)}&topic=${encodeURIComponent(groupId)}`;
    categories.append(topicLink);

    const sections = byId('projectSections');
    sections.replaceChildren();
    addSection(sections, window.MaviSiteI18n?.t('section.overview') || 'Overview', [project.overview]);
    addSection(sections, window.MaviSiteI18n?.t('section.context') || 'Context', [project.context]);
    addSection(sections, window.MaviSiteI18n?.t('section.work') || 'Work notes', [], project.work);
    addSection(sections, window.MaviSiteI18n?.t('section.results') || 'Results & validation', [project.outcome]);
    const facts = byId('projectFacts');
    facts.replaceChildren();
    [[window.MaviSiteI18n?.t('fact.type') || 'Work type', project.kind], [window.MaviSiteI18n?.t('fact.period') || 'Period', project.period], [window.MaviSiteI18n?.t('fact.publication') || 'Publication', project.state]].forEach(([label, value]) => {
      const row = create('div');
      row.append(create('dt', '', label), create('dd', '', value));
      facts.append(row);
    });

    const tools = byId('projectTools');
    tools.replaceChildren();
    const toolsSection = tools.closest('.rail-tools');
    if (project.tools?.length) project.tools.forEach(tool => tools.append(create('span', '', tool)));
    else toolsSection.hidden = true;
    const resourceLinks = byId('resourceLinks');
    resourceLinks.replaceChildren();
    const resourceSection = byId('projectResources');
    const resourceNote = resourceSection.querySelector('p');
    const furtherResources = project.resources || [];
    if (furtherResources.length) {
      resourceSection.hidden = false;
      resourceNote.hidden = true;
      const wrapper = create('div', 'project-resource-links');
      furtherResources.forEach(resource => {
        if (!resource.href || !resource.href.startsWith('/')) return;
        const language = window.MaviSiteI18n?.language || 'en';
        const label = language === 'fr' ? resource.labelFr || resource.label : language === 'pt' ? resource.labelPt || resource.label : resource.label;
        const link = create('a', resource.primary ? 'button-primary' : '', label);
        link.href = resource.href.slice(1);
        const arrow = create('span', '', '↗');
        arrow.setAttribute('aria-hidden', 'true');
        link.append(arrow);
        wrapper.append(link);
      });
      resourceLinks.append(wrapper);
    } else {
      resourceSection.hidden = true;
      resourceNote.hidden = true;
    }
    const relatedSection = byId('projectRelated');
    const relatedLinks = byId('relatedProjectLinks');
    relatedLinks.replaceChildren();
    const publicProjects = archive.projects.filter(item => item.visibility === 'public' && item.slug !== source.slug);
    const overlap = (left = [], right = []) => left.filter(value => right.includes(value)).length;
    const excludedRelatedProjectSlugs = new Set(source.excludeRelatedProjectSlugs || []);
    const explicitRelated = (source.relatedProjectSlugs || []).map(relatedSlug => publicProjects.find(item => item.slug === relatedSlug)).filter(Boolean);
    const related = publicProjects.map(item => ({
      item,
      score: overlap(source.groupIds, item.groupIds) * 8
        + overlap(source.familyIds, item.familyIds) * 5
        + overlap(source.tags, item.tags) * 3
        + (source.topic && source.topic === item.topic ? 2 : 0)
        + (source.family && source.family === item.family ? 1 : 0)
    })).filter(entry => entry.score > 0 && !excludedRelatedProjectSlugs.has(entry.item.slug) && !explicitRelated.some(({ slug }) => slug === entry.item.slug))
      .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title))
      .slice(0, Math.max(0, 3 - explicitRelated.length));
    const relatedProjects = [...explicitRelated, ...related.map(({ item }) => item)];
    relatedProjects.forEach(item => {
      const localizedItem = window.MaviSiteI18n?.project(item) || item;
      const link = create('a', '', localizedItem.title);
      link.href = `projects/${encodeURIComponent(item.slug)}/`;
      link.append(create('span', '', '→'));
      relatedLinks.append(link);
    });
    relatedSection.hidden = relatedProjects.length === 0;
    if (animate) {
      document.documentElement.classList.add('js-motion');
      document.querySelectorAll('.project-detail-head,.project-sections section,.project-resources,.project-related,.project-side-rail').forEach((element, index) => {
        element.classList.add('reveal');
        element.style.transitionDelay = `${Math.min(index * 35, 210)}ms`;
      });
      const reveal = [...document.querySelectorAll('.reveal')];
      if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) reveal.forEach(element => element.classList.add('is-visible'));
      else {
        const observer = new IntersectionObserver(entries => entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }), { threshold: 0.1 });
        reveal.forEach(element => observer.observe(element));
      }
    } else document.querySelectorAll('.project-detail-head,.project-sections section,.project-resources,.project-related,.project-side-rail').forEach(element => element.classList.add('is-visible'));
  }

  async function start() {
    try {
      const response = await fetch('mavi-projects.json', { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const archive = await response.json();
      const source = archive.projects.find(item => item.slug === slug);
      if (!source) throw new Error('Not found');
      render(source, archive);
      document.addEventListener('mavi-site-language-change', () => render(source, archive, false));
    } catch {
      byId('projectDetail').hidden = true;
      byId('projectError').hidden = false;
      document.title = window.MaviSiteI18n?.t('projects.errorTitle') || 'Project not found — Mavi';
    }
  }

  document.getElementById('year').textContent = new Intl.DateTimeFormat('en-GB', { year: 'numeric' }).format(new Date());
  start();
})();
