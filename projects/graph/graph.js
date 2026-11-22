(() => {
  const svg = document.getElementById('projectGraph');
  if (!svg) return;
  const viewport = document.getElementById('graphViewport');
  const edgeLayer = document.getElementById('graphEdges');
  const nodeLayer = document.getElementById('graphNodes');
  const NS = 'http://www.w3.org/2000/svg';
  const center = { x: 900, y: 550 };
  const defaults = { tab: 'filters', viewPreset: 'overview', query: '', domain: '', showDomains: true, showTech: true, showProjects: false, showLabels: true, showArrows: false, animate: true, fade: 25, nodeSize: 100, link: 100, center: 35, repel: 70, linkForce: 45, distance: 120, depth: 1, scale: 1, pan: { x: 0, y: 0 } };
  const viewPresets = { overview: { showDomains: true, showTech: true, showProjects: false, showLabels: true, fade: 25 }, domains: { showDomains: true, showTech: false, showProjects: false, showLabels: true, fade: 0 }, technologies: { showDomains: false, showTech: true, showProjects: false, showLabels: true, fade: 25 }, projects: { showDomains: false, showTech: true, showProjects: true, showLabels: true, fade: 40 }, everything: { showDomains: true, showTech: true, showProjects: true, showLabels: false, fade: 55 } };
  const viewPresetLabelKeys = { overview: 'graph.view.overview', domains: 'graph.view.domains', technologies: 'graph.view.technologies', projects: 'graph.view.projects', everything: 'graph.view.everything', custom: 'graph.view.custom' };
  const storageKey = 'mavi-knowledge-graph-settings-v3';
  const state = { ...defaults, pan: { ...defaults.pan }, hiddenDomains: new Set() };
  let archive = null; let nodes = []; let edges = []; let animation = 0; let alpha = 0; let drag = null; let canvasDrag = null; let revealAnimation = 0; let touchTimer = 0; let suppressClick = false; let mobilePanelQuery = null;
  const positions = new Map();
  let projectIndex = new Map();
  let focusNodeId = '';
  let focusDepth = 1;
  let panelOpen = true;
  let initialRender = true;
  const i18n = () => window.MaviSiteI18n;
  const translate = (key, values = {}) => { let value = i18n()?.t(key) || key; Object.entries(values).forEach(([name, replacement]) => { value = value.replaceAll(`{${name}}`, String(replacement)); }); return value; };
  const localProject = (project) => { try { return i18n()?.project(project) || project; } catch (error) { return project; } };
  const domainLabel = (domain) => i18n()?.t(`tree.family.${domain.id}`) || domain.title || domain.id;
  const domainShortLabel = (domain) => { const key = `graph.domainShort.${domain.id}`; const localized = translate(key); return localized === key ? domainLabel(domain) : localized; };
  const slug = (value) => String(value || '').toLocaleLowerCase(i18n()?.language || 'fr');
  const projectId = (project) => project.id || project.slug;
  const humanize = (tag) => tag.split('-').map((part) => part ? part[0].toUpperCase() + part.slice(1) : part).join(' ');
  const el = (tag, attrs = {}) => { const item = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([key, value]) => item.setAttribute(key, String(value))); return item; };
  const html = (tag, text, className) => { const item = document.createElement(tag); if (className) item.className = className; item.textContent = text; return item; };
  const colorFor = (id) => ({ cyber: '#ff607a', reverse: '#54e5ce', ctf: '#ff9a62', ai: '#bd91ff', bots: '#64caff', automation: '#ffb35c', systems: '#7aa8ff', devops: '#c3ee67', web: '#55d8ff', mobile: '#d38cff', iot: '#58efd0', games: '#ff6ea8', research: '#ffd166' })[id] || '#a9ff70';
  const syncUrlState = () => {
    try {
      const params = new URLSearchParams();
      if (state.viewPreset !== defaults.viewPreset) params.set('view', state.viewPreset);
      if (state.query) params.set('q', state.query);
      if (state.domain) params.set('domain', state.domain);
      const types = `${state.showDomains ? 'd' : ''}${state.showTech ? 't' : ''}${state.showProjects ? 'p' : ''}`;
      if (types !== 'dt') params.set('types', types);
      if (state.depth !== defaults.depth) params.set('depth', String(state.depth));
      if (state.tab !== defaults.tab) params.set('tab', state.tab);
      if (focusNodeId) params.set('focus', focusNodeId);
      const query = params.toString();
      window.history.replaceState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`);
    } catch (error) { /* Ignore unavailable history in embedded previews. */ }
  };
  const loadUrlState = () => {
    try {
      const params = new URLSearchParams(window.location.search);
      const view = params.get('view');
      if (view && viewPresets[view]) { Object.assign(state, viewPresets[view], { viewPreset: view, query: '', domain: '' }); focusNodeId = ''; }
      if (params.has('q')) state.query = params.get('q') || '';
      if (params.has('domain')) state.domain = params.get('domain') || '';
      if (params.has('types')) { const types = params.get('types') || ''; state.showDomains = types.includes('d'); state.showTech = types.includes('t'); state.showProjects = types.includes('p'); }
      if (params.has('depth')) state.depth = Math.max(1, Math.min(3, Number(params.get('depth')) || defaults.depth));
      if (params.has('tab') && ['filters', 'groups', 'display', 'forces'].includes(params.get('tab'))) state.tab = params.get('tab');
      if (params.has('focus')) focusNodeId = params.get('focus') || '';
      focusDepth = state.depth;
    } catch (error) { /* Ignore malformed URLs. */ }
  };
  const updatePresetUI = () => { document.querySelectorAll('[data-graph-preset]').forEach((button) => { const active = state.viewPreset === button.dataset.graphPreset; button.classList.toggle('is-active', active); button.setAttribute('aria-pressed', String(active)); }); const name = document.getElementById('graphViewName'); if (name) name.textContent = translate(viewPresetLabelKeys[state.viewPreset] || viewPresetLabelKeys.custom); };
  const setPanelOpen = (open, persist = true) => {
    const panel = document.getElementById('graphPanel');
    const button = document.getElementById('graphSettings');
    const backdrop = document.getElementById('graphPanelBackdrop');
    if (!panel || !button) return;
    panelOpen = open;
    panel.classList.toggle('is-collapsed', !open);
    button.setAttribute('aria-expanded', String(open));
    button.classList.toggle('is-active', open);
    if (backdrop) backdrop.hidden = !open || !mobilePanelQuery?.matches;
    if (persist) syncUrlState();
  };
  const syncPanelViewport = () => setPanelOpen(!mobilePanelQuery?.matches, false);
  const applyPreset = (name) => { if (!archive || !viewPresets[name]) return; Object.assign(state, viewPresets[name], { viewPreset: name, query: '', domain: '', scale: 1, pan: { x: 0, y: 0 } }); state.hiddenDomains.clear(); focusNodeId = ''; focusDepth = state.depth; saveSettings(); hydrate(); render(makeData(archive)); };
  const nodeRadius = (node) => { const multiplier = state.nodeSize / 100; if (node.type === 'domain') return 18 * multiplier; if (node.type === 'project') return 3 * multiplier; return (5 + Math.min(11, Math.sqrt(node.projectIds.size) * 1.5)) * multiplier; };
  const svgPoint = (event) => { const matrix = svg.getScreenCTM()?.inverse(); return matrix ? new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix) : { x: 900, y: 550 }; };
  const graphPoint = (event) => { const matrix = viewport.getScreenCTM()?.inverse(); return matrix ? new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix) : svgPoint(event); };
  const relatedNodeIds = (rootId, depth) => { const found = new Set([rootId]); let frontier = new Set([rootId]); for (let level = 0; level < depth; level += 1) { const next = new Set(); edges.forEach(({ a, b }) => { if (frontier.has(a.id)) next.add(b.id); if (frontier.has(b.id)) next.add(a.id); }); next.forEach((id) => found.add(id)); frontier = next; } return found; };

  function makeData(data) {
    const projects = data.projects.filter((project) => project.visibility === 'public');
    projectIndex = new Map(projects.map((project) => [projectId(project), project]));
    const families = [...(data.families || [])].sort((a, b) => (a.order || 0) - (b.order || 0));
    const tags = new Map();
    projects.forEach((project) => (project.tags || []).forEach((tag) => { const id = tag.toLowerCase(); if (!tags.has(id)) tags.set(id, { id, type: 'technology', title: humanize(tag), projectIds: new Set(), domainIds: new Set() }); const tech = tags.get(id); tech.projectIds.add(projectId(project)); (project.familyIds || []).forEach((familyId) => tech.domainIds.add(familyId)); }));
    const built = []; const domainNodes = new Map();
    families.forEach((family, index) => { const angle = -Math.PI / 2 + (index / Math.max(1, families.length)) * Math.PI * 2; const position = positions.get(`domain:${family.id}`) || { x: center.x + Math.cos(angle) * 365, y: center.y + Math.sin(angle) * 305 }; const node = { id: family.id, type: 'domain', title: domainShortLabel(family), record: family, projectIds: new Set(), domainIds: new Set([family.id]), ...position }; domainNodes.set(family.id, node); built.push(node); });
    [...tags.values()].forEach((tech, index) => { const parent = domainNodes.get([...tech.domainIds][0]); const angle = index * 2.399963; const position = positions.get(`technology:${tech.id}`) || { x: (parent?.x || center.x) + Math.cos(angle) * (75 + Math.sqrt(index) * 9), y: (parent?.y || center.y) + Math.sin(angle) * (75 + Math.sqrt(index) * 9) }; built.push({ ...tech, ...position }); });
    if (state.showProjects) projects.forEach((project, index) => { const position = positions.get(`project:${projectId(project)}`) || { x: center.x + Math.cos(index * 2.4) * 260, y: center.y + Math.sin(index * 2.4) * 220 }; built.push({ id: projectId(project), type: 'project', title: localProject(project).title, record: project, projectIds: new Set([projectId(project)]), domainIds: new Set(project.familyIds || []), ...position }); });
    return { projects, families, nodes: built };
  }

  function makeEdges(model) {
    const next = []; const domains = new Map(model.nodes.filter((node) => node.type === 'domain').map((node) => [node.id, node])); const technologies = new Map(model.nodes.filter((node) => node.type === 'technology').map((node) => [node.id, node]));
    technologies.forEach((tech) => tech.domainIds.forEach((domainId) => { const domain = domains.get(domainId); if (domain) { domain.projectIds = new Set([...domain.projectIds, ...tech.projectIds]); next.push({ a: domain, b: tech }); } }));
    if (state.showProjects) model.nodes.filter((node) => node.type === 'project').forEach((project) => technologies.forEach((tech) => { if (tech.projectIds.has(project.id)) next.push({ a: tech, b: project }); }));
    return next;
  }

  function renderAccessibleList(model) {
    const list = document.getElementById('graphList');
    if (!list) return;
    list.replaceChildren();
    model.families.forEach((family) => {
      const technologies = model.nodes.filter((node) => node.type === 'technology' && node.domainIds.has(family.id)).sort((a, b) => a.title.localeCompare(b.title));
      if (!technologies.length) return;
      const section = document.createElement('section');
      section.className = 'graph-accessible-section';
      section.append(html('h2', domainLabel(family)));
      const items = document.createElement('ul');
      technologies.forEach((node) => {
        const item = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'graph-accessible-node';
        const countKey = node.projectIds.size === 1 ? 'graph.projectCount.one' : 'graph.projectCount.many';
        button.textContent = `${node.title} · ${translate(countKey, { count: node.projectIds.size })}`;
        button.addEventListener('click', () => {
          const current = nodes.find((candidate) => candidate.id === node.id && candidate.type === 'technology');
          if (!current) return;
          openDetail(current);
          document.querySelector('.graph-stage')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
        item.append(button);
        items.append(item);
      });
      section.append(items);
      list.append(section);
    });
  }

  function render(model) {
    cancelAnimationFrame(animation); cancelAnimationFrame(revealAnimation); hideContextMenu(); const detail = document.getElementById('graphDetail'); if (detail) { detail.hidden = true; detail.replaceChildren(); } nodes = model.nodes; edges = makeEdges(model); edgeLayer.replaceChildren(); nodeLayer.replaceChildren();
    edges.forEach((edge) => { edge.line = el('line', { class: 'graph-edge' }); edgeLayer.append(edge.line); });
    nodes.forEach((node) => {
      const group = el('g', { class: `graph-node ${node.type}`, tabindex: '0', role: 'button', 'aria-label': node.title, transform: `translate(${node.x} ${node.y})` });
      const circle = el('circle', { r: nodeRadius(node) });
      const color = node.type === 'domain' ? colorFor(node.id) : colorFor([...node.domainIds][0]);
      circle.style.stroke = color;
      circle.style.strokeWidth = node.type === 'domain' ? '2' : '';
      circle.style.fill = node.type === 'domain' ? '' : color;
      circle.style.fillOpacity = node.type === 'technology' ? '.62' : '';
      group.append(circle);
      const text = el('text', { x: node.type === 'domain' ? nodeRadius(node) + 10 : nodeRadius(node) + 7, y: 4 });
      text.textContent = node.title;
      group.append(text);
      const title = el('title'); title.textContent = `${node.title} · ${translate(node.projectIds.size === 1 ? 'graph.projectCount.one' : 'graph.projectCount.many', { count: node.projectIds.size })}`; group.append(title);
      group.addEventListener('click', () => { if (suppressClick) { suppressClick = false; return; } hideContextMenu(); openDetail(node); });
      group.addEventListener('contextmenu', (event) => { event.preventDefault(); event.stopPropagation(); openContextMenu(node, event); });
      group.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); hideContextMenu(); openDetail(node); } });
      group.addEventListener('focus', () => highlight(node)); group.addEventListener('blur', () => { if (!document.getElementById('graphDetail')?.hidden) return; highlight(null); });
      group.addEventListener('pointerdown', (event) => { event.stopPropagation(); window.clearTimeout(touchTimer); touchTimer = 0; suppressClick = false; hideContextMenu(); document.querySelector('.graph-stage')?.classList.add('is-interacting'); drag = { node, pointerType: event.pointerType, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, moved: false }; group.classList.add('is-pressed'); if (event.pointerType === 'touch') touchTimer = window.setTimeout(() => { drag = null; group.classList.remove('is-pressed'); document.querySelector('.graph-stage')?.classList.remove('is-interacting'); suppressClick = true; openContextMenu(node, event); }, 550); group.setPointerCapture(event.pointerId); });
      group.addEventListener('pointerenter', () => highlight(node)); group.addEventListener('pointerleave', () => highlight(null));
      node.element = group; nodeLayer.append(group);
    });
    updateFilters(model); renderAccessibleList(model); applyFilter(); updateView(); if (initialRender && state.scale === defaults.scale && state.pan.x === 0 && state.pan.y === 0) fitGraph(); initialRender = false; alpha = state.animate ? 1 : 0.45; physics();
  }

  function replayReveal() {
    cancelAnimationFrame(revealAnimation);
    const ordered = nodes.filter((node) => !node.hidden).sort((a, b) => (a.type === 'domain' ? -1 : b.type === 'domain' ? 1 : a.title.localeCompare(b.title)));
    if (!ordered.length) return;
    ordered.forEach((node) => { node.element.style.opacity = '0'; });
    edges.forEach((edge) => { edge.line.style.opacity = '0'; });
    const started = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - started) / 1500);
      const cutoff = Math.ceil(progress * ordered.length);
      ordered.forEach((node, index) => { node.element.style.opacity = index < cutoff ? '' : '0'; });
      edges.forEach((edge) => { edge.line.style.opacity = (!edge.a.hidden && !edge.b.hidden && edge.a.element.style.opacity !== '0' && edge.b.element.style.opacity !== '0') ? '' : '0'; });
      if (progress < 1) revealAnimation = requestAnimationFrame(tick); else { ordered.forEach((node) => { node.element.style.opacity = ''; }); edges.forEach((edge) => { edge.line.style.opacity = ''; }); applyFilter(); }
    };
    revealAnimation = requestAnimationFrame(tick);
  }

  function physics() {
    const tick = () => { const centerStrength = state.center / 100 * 0.0015; const repelStrength = 180 + state.repel / 100 * 1500; const linkStrength = 0.001 + state.linkForce / 100 * 0.009; const pairwiseLimit = 600; const physicsDecay = nodes.length > pairwiseLimit ? 0.96 : 0.992; nodes.forEach((node) => { if (node.type === 'domain') { node.vx = 0; node.vy = 0; return; } node.vx = (node.vx || 0) * 0.86 + (center.x - node.x) * centerStrength; node.vy = (node.vy || 0) * 0.86 + (center.y - node.y) * centerStrength; }); if (nodes.length <= pairwiseLimit) for (let i = 0; i < nodes.length; i += 1) for (let j = i + 1; j < nodes.length; j += 1) { const a = nodes[i]; const b = nodes[j]; const dx = a.x - b.x; const dy = a.y - b.y; const distance = Math.max(16, Math.hypot(dx, dy)); const force = repelStrength / (distance * distance); a.vx += dx / distance * force; a.vy += dy / distance * force; b.vx -= dx / distance * force; b.vy -= dy / distance * force; } edges.forEach(({ a, b }) => { const dx = b.x - a.x; const dy = b.y - a.y; const distance = Math.max(1, Math.hypot(dx, dy)); const force = (distance - state.distance) * linkStrength; a.vx += dx / distance * force; a.vy += dy / distance * force; b.vx -= dx / distance * force; b.vy -= dy / distance * force; }); nodes.forEach((node) => { if (node.type !== 'domain' && (!drag || drag.node !== node)) { node.x += Math.max(-10, Math.min(10, node.vx)); node.y += Math.max(-10, Math.min(10, node.vy)); } node.x = Math.max(30, Math.min(1770, node.x)); node.y = Math.max(30, Math.min(1070, node.y)); node.element?.setAttribute('transform', `translate(${node.x} ${node.y})`); }); edges.forEach(({ a, b, line }) => { line.setAttribute('x1', a.x); line.setAttribute('y1', a.y); line.setAttribute('x2', b.x); line.setAttribute('y2', b.y); }); alpha *= physicsDecay; if (alpha > 0.04 || drag) animation = requestAnimationFrame(tick); };
    tick();
  }

  function applyFilter() {
    const query = slug(document.getElementById('graphFilterSearch')?.value || state.query);
    const family = document.getElementById('graphDomain')?.value || state.domain;
    const focus = focusNodeId ? relatedNodeIds(focusNodeId, focusDepth) : null;
    const parts = query.split(/\s+/).filter(Boolean);
    const directMatch = (node) => !parts.length || parts.every((part) => {
      const [operator, raw] = part.split(':');
      const value = raw ? slug(raw) : part;
      if (operator === 'tag' && raw) return node.type === 'technology' && slug(node.title).includes(value);
      if (operator === 'domain' && raw) return node.domainIds.has(value) || node.id === value;
      if (operator === 'project' && raw) return slug(node.title).includes(value) || [...node.projectIds].some((id) => slug(id).includes(value));
      return slug(node.title).includes(value) || [...node.projectIds].some((id) => { const project = projectIndex.get(id); return project && slug(localProject(project).title).includes(value); });
    });
    let visible = 0;
    nodes.forEach((node) => {
      const typeEnabled = (node.type === 'domain' && state.showDomains) || (node.type === 'technology' && state.showTech) || (node.type === 'project' && state.showProjects);
      const linkedMatch = !parts.length || edges.some(({ a, b }) => (a === node && directMatch(b)) || (b === node && directMatch(a)));
      const textMatch = directMatch(node) || linkedMatch;
      const domainMatch = !family || node.domainIds.has(family);
      const groupMatch = node.type === 'domain' ? !state.hiddenDomains.has(node.id) : [...node.domainIds].some((id) => !state.hiddenDomains.has(id));
      const focusMatch = !focus || focus.has(node.id);
      const show = typeEnabled && textMatch && domainMatch && groupMatch && focusMatch;
      node.hidden = !show; node.element.style.display = show ? '' : 'none'; node.element.setAttribute('aria-hidden', String(!show)); if (show) visible += 1;
    });
    edges.forEach(({ a, b, line }) => { line.style.display = a.hidden || b.hidden ? 'none' : ''; });
    document.getElementById('graphCount').textContent = translate('graph.visibleCount', { visible, links: edges.filter(({ a, b }) => !a.hidden && !b.hidden).length });
    document.getElementById('graphEmpty').hidden = visible > 0;
    document.getElementById('graphClearFocus').hidden = !focusNodeId;
  }
  function highlight(node) { const connected = new Set([node]); if (node) edges.forEach(({ a, b }) => { if (a === node) connected.add(b); if (b === node) connected.add(a); }); nodes.forEach((item) => item.element.classList.toggle('is-dimmed', Boolean(node) && !connected.has(item))); edges.forEach((edge) => edge.line.classList.toggle('is-active', Boolean(node) && (edge.a === node || edge.b === node))); }
  function hideContextMenu() { const menu = document.getElementById('graphContextMenu'); menu.hidden = true; menu.replaceChildren(); }
  function openContextMenu(node, event) { const menu = document.getElementById('graphContextMenu'); menu.replaceChildren(); const stage = document.querySelector('.graph-stage'); const rect = stage.getBoundingClientRect(); menu.style.left = `${Math.min(rect.width - 190, Math.max(8, event.clientX - rect.left))}px`; menu.style.top = `${Math.min(rect.height - 130, Math.max(8, event.clientY - rect.top))}px`; const addAction = (key, action) => { const button = html('button', translate(key)); button.type = 'button'; button.setAttribute('role', 'menuitem'); button.addEventListener('click', () => { action(); hideContextMenu(); }); menu.append(button); }; addAction('graph.focusLocal', () => { if (!state.showProjects) { state.showProjects = true; document.getElementById('graphShowProjects').checked = true; render(makeData(archive)); } focusNodeId = node.id; focusDepth = Number(document.getElementById('graphDepth').value || 1); saveSettings(); applyFilter(); }); addAction('graph.openDetails', () => openDetail(node)); if (node.type === 'project') addAction('graph.openProject', () => { window.location.href = `projects/${encodeURIComponent(node.record.slug)}/`; }); menu.hidden = false; }
  function openDetail(node) { highlight(node); nodes.forEach((item) => item.element.classList.toggle('is-selected', item === node)); const panel = document.getElementById('graphDetail'); panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'false'); panel.setAttribute('aria-labelledby', 'graph-detail-title'); panel.replaceChildren(); panel.hidden = false; const close = document.createElement('button'); close.type = 'button'; close.className = 'graph-detail-close'; close.setAttribute('aria-label', translate('graph.close')); close.textContent = '×'; const restoreFocus = () => { if (node.element?.isConnected) node.element.focus({ preventScroll: true }); }; close.onclick = () => { panel.hidden = true; highlight(null); nodes.forEach((item) => item.element.classList.remove('is-selected')); restoreFocus(); }; const typeKey = node.type === 'domain' ? 'graph.node.domain' : node.type === 'technology' ? 'graph.node.technology' : 'graph.node.project'; const countKey = node.projectIds.size === 1 ? 'graph.connected.one' : 'graph.connected.many'; const heading = html('h2', node.title); heading.id = 'graph-detail-title'; panel.append(close, html('p', translate(typeKey), 'graph-detail-kicker'), heading, html('p', translate(countKey, { count: node.projectIds.size }), 'graph-detail-count')); const list = document.createElement('ul'); archive.projects.filter((project) => node.projectIds.has(projectId(project))).slice(0, 18).forEach((project) => { const li = document.createElement('li'); const link = document.createElement('a'); link.href = new URL(`projects/${encodeURIComponent(project.slug)}/`, document.baseURI).href; link.textContent = localProject(project).title; li.append(link); list.append(li); }); panel.append(list); if (node.projectIds.size > 18) panel.append(html('p', translate('graph.showingFirst', { visible: 18, total: node.projectIds.size }), 'graph-detail-more')); if (node.type === 'project' && node.record?.slug) { const open = document.createElement('a'); open.href = new URL(`projects/${encodeURIComponent(node.record.slug)}/`, document.baseURI).href; open.className = 'graph-detail-open'; open.textContent = translate('graph.openProject'); panel.append(open); } requestAnimationFrame(() => close.focus({ preventScroll: true })); }
  function updateView() { viewport.setAttribute('transform', `translate(${state.pan.x} ${state.pan.y}) translate(900 550) scale(${state.scale}) translate(-900 -550)`); document.getElementById('graphZoomLabel').textContent = `${Math.round(state.scale * 100)}%`; const threshold = state.fade / 100; const labelOpacity = Math.max(0, Math.min(1, (state.scale - threshold) / Math.max(.01, 1 - threshold))); document.querySelectorAll('.graph-node text').forEach((text) => { text.style.opacity = state.showLabels ? labelOpacity : 0; }); document.querySelectorAll('.graph-edge').forEach((line) => { line.style.strokeWidth = `${state.link / 100}`; line.setAttribute('marker-end', state.showArrows ? 'url(#graphArrow)' : ''); }); }
  function setSetting(key, value) { state[key] = value; if (['showDomains', 'showTech', 'showProjects'].includes(key)) state.viewPreset = 'custom'; updatePresetUI(); saveSettings(); if (key === 'showProjects') { if (archive) render(makeData(archive)); return; } if (!archive) return; applyFilter(); updateView(); if (['center', 'repel', 'linkForce', 'distance', 'animate'].includes(key)) { cancelAnimationFrame(animation); alpha = state.animate ? 1 : 0.25; physics(); } if (key === 'animate' && value) replayReveal(); }
  function updateFilters(model) {
    const domainSelect = document.getElementById('graphDomain');
    domainSelect.replaceChildren(); domainSelect.append(new Option(translate('graph.allDomains'), ''));
    model.families.forEach((family) => domainSelect.append(new Option(domainLabel(family), family.id)));
    domainSelect.value = state.domain;
    const groups = document.getElementById('graphGroups'); groups.replaceChildren();
    model.families.forEach((family) => {
      const label = document.createElement('label'); label.className = 'graph-group-option';
      const input = document.createElement('input'); input.type = 'checkbox'; input.checked = !state.hiddenDomains.has(family.id); input.dataset.domain = family.id;
      const swatch = document.createElement('i'); swatch.style.background = colorFor(family.id);
      label.append(input, swatch, html('span', domainLabel(family)), html('small', String(model.nodes.filter((node) => node.type === 'technology' && node.domainIds.has(family.id)).length))); groups.append(label);
      input.addEventListener('change', () => { if (input.checked) state.hiddenDomains.delete(family.id); else state.hiddenDomains.add(family.id); saveSettings(); applyFilter(); });
    });
    document.getElementById('graphDomainTotal').textContent = model.families.length; document.getElementById('graphTechTotal').textContent = model.nodes.filter((node) => node.type === 'technology').length; document.getElementById('graphProjectTotal').textContent = model.projects.length;
  }
  function resetView() { state.scale = 1; state.pan = { x: 0, y: 0 }; saveSettings(); updateView(); }
  function fitGraph() { const shown = nodes.filter((node) => !node.hidden); if (!shown.length) return; const minX = Math.min(...shown.map((node) => node.x)); const maxX = Math.max(...shown.map((node) => node.x)); const minY = Math.min(...shown.map((node) => node.y)); const maxY = Math.max(...shown.map((node) => node.y)); state.scale = Math.max(0.45, Math.min(1.5, Math.min(1640 / Math.max(300, maxX - minX + 180), 950 / Math.max(240, maxY - minY + 160)))); state.pan = { x: (1800 - (minX + maxX) * state.scale) / 2, y: (1100 - (minY + maxY) * state.scale) / 2 }; saveSettings(); updateView(); }
  function loadSettings() { try { const saved = JSON.parse(localStorage.getItem(storageKey) || 'null'); if (!saved || typeof saved !== 'object') return; Object.keys(defaults).forEach((key) => { if (!(key in saved)) return; if (key === 'pan' && saved.pan && Number.isFinite(Number(saved.pan.x)) && Number.isFinite(Number(saved.pan.y))) state.pan = { x: Number(saved.pan.x), y: Number(saved.pan.y) }; else if (key !== 'pan') state[key] = saved[key]; }); if (!['filters', 'groups', 'display', 'forces'].includes(state.tab)) state.tab = defaults.tab; if (!Object.prototype.hasOwnProperty.call(viewPresets, state.viewPreset) && state.viewPreset !== 'custom') state.viewPreset = defaults.viewPreset; if (!Number.isFinite(Number(state.depth))) state.depth = defaults.depth; if (Array.isArray(saved.hiddenDomains)) saved.hiddenDomains.forEach((domain) => state.hiddenDomains.add(String(domain))); focusNodeId = typeof saved.focusNodeId === 'string' ? saved.focusNodeId : ''; focusDepth = Number.isFinite(Number(saved.focusDepth)) ? Number(saved.focusDepth) : state.depth; } catch (error) { /* Ignore unavailable or malformed browser storage. */ } }
  function saveSettings() { try { localStorage.setItem(storageKey, JSON.stringify({ ...state, pan: { ...state.pan }, hiddenDomains: [...state.hiddenDomains], focusNodeId, focusDepth })); } catch (error) { /* Ignore private-mode storage failures. */ } syncUrlState(); }
  function hydrate() { document.getElementById('graphSearch').value = state.query; document.getElementById('graphFilterSearch').value = state.query; document.getElementById('graphDomain').value = state.domain; document.getElementById('graphDepth').value = state.depth; document.getElementById('graphDepthValue').textContent = state.depth; [['graphShowDomains', 'showDomains'], ['graphShowTech', 'showTech'], ['graphShowProjects', 'showProjects'], ['graphShowLabels', 'showLabels'], ['graphShowArrows', 'showArrows'], ['graphAnimate', 'animate']].forEach(([id, key]) => { document.getElementById(id).checked = state[key]; }); [['graphFade', 'fade'], ['graphNodeSize', 'nodeSize'], ['graphLink', 'link'], ['graphCenter', 'center'], ['graphRepel', 'repel'], ['graphLinkForce', 'linkForce'], ['graphDistance', 'distance']].forEach(([id, key]) => { document.getElementById(id).value = state[key]; }); [['graphFadeValue', `${state.fade}%`], ['graphNodeSizeValue', `${(state.nodeSize / 100).toFixed(1)}×`], ['graphLinkValue', `${(state.link / 100).toFixed(1)}×`], ['graphCenterValue', `${state.center}%`], ['graphRepelValue', `${state.repel}%`], ['graphLinkForceValue', `${state.linkForce}%`], ['graphDistanceValue', String(state.distance)]].forEach(([id, value]) => { document.getElementById(id).textContent = value; }); document.querySelectorAll('[data-graph-tab]').forEach((button) => { const active = button.dataset.graphTab === state.tab; button.classList.toggle('is-active', active); button.setAttribute('aria-selected', String(active)); }); document.querySelectorAll('[data-graph-panel]').forEach((panel) => { const active = panel.dataset.graphPanel === state.tab; panel.classList.toggle('is-active', active); panel.toggleAttribute('hidden', !active); }); updatePresetUI(); }
  function bind() {
    document.querySelectorAll('[data-graph-tab]').forEach((button) => button.addEventListener('click', () => { const tab = button.dataset.graphTab; state.tab = tab; saveSettings(); document.querySelectorAll('[data-graph-tab]').forEach((item) => { const active = item === button; item.classList.toggle('is-active', active); item.setAttribute('aria-selected', String(active)); }); document.querySelectorAll('[data-graph-panel]').forEach((panel) => { const active = panel.dataset.graphPanel === tab; panel.classList.toggle('is-active', active); panel.toggleAttribute('hidden', !active); }); }));
    document.querySelectorAll('[data-graph-preset]').forEach((button) => button.addEventListener('click', () => applyPreset(button.dataset.graphPreset)));
    document.getElementById('graphSettings').addEventListener('click', () => setPanelOpen(!panelOpen)); document.getElementById('graphPanelBackdrop')?.addEventListener('click', () => setPanelOpen(false));
     document.getElementById('graphReplay').addEventListener('click', replayReveal);
    document.getElementById('graphSearch').addEventListener('input', (event) => { state.query = event.target.value; state.viewPreset = 'custom'; updatePresetUI(); document.getElementById('graphFilterSearch').value = state.query; saveSettings(); applyFilter(); }); document.getElementById('graphFilterSearch').addEventListener('input', (event) => { state.query = event.target.value; state.viewPreset = 'custom'; updatePresetUI(); document.getElementById('graphSearch').value = state.query; saveSettings(); applyFilter(); }); document.getElementById('graphDomain').addEventListener('change', (event) => { state.domain = event.target.value; state.viewPreset = 'custom'; updatePresetUI(); saveSettings(); applyFilter(); }); document.getElementById('graphDepth').addEventListener('input', (event) => { focusDepth = state.depth = Number(event.target.value); saveSettings(); document.getElementById('graphDepthValue').textContent = String(state.depth); if (focusNodeId) applyFilter(); }); document.getElementById('graphClearFocus').addEventListener('click', () => { focusNodeId = ''; saveSettings(); applyFilter(); }); document.getElementById('graphClearSearch').addEventListener('click', () => { state.query = ''; state.domain = ''; state.hiddenDomains.clear(); focusNodeId = ''; state.viewPreset = state.showDomains === defaults.showDomains && state.showTech === defaults.showTech && state.showProjects === defaults.showProjects ? defaults.viewPreset : 'custom'; hydrate(); saveSettings(); applyFilter(); });
    document.getElementById('graphDepth').addEventListener('input', (event) => event.target.setAttribute('aria-valuetext', String(event.target.value)));
    [['graphShowDomains', 'showDomains'], ['graphShowTech', 'showTech'], ['graphShowProjects', 'showProjects'], ['graphShowLabels', 'showLabels'], ['graphShowArrows', 'showArrows'], ['graphAnimate', 'animate']].forEach(([id, key]) => document.getElementById(id).addEventListener('change', (event) => setSetting(key, event.target.checked)));
    [['graphFade', 'fade', 'graphFadeValue', '%'], ['graphNodeSize', 'nodeSize', 'graphNodeSizeValue', '×'], ['graphLink', 'link', 'graphLinkValue', '×'], ['graphCenter', 'center', 'graphCenterValue', '%'], ['graphRepel', 'repel', 'graphRepelValue', '%'], ['graphLinkForce', 'linkForce', 'graphLinkForceValue', '%'], ['graphDistance', 'distance', 'graphDistanceValue', '']].forEach(([id, key, output, suffix]) => document.getElementById(id).addEventListener('input', (event) => { const value = Number(event.target.value); setSetting(key, value); document.getElementById(output).textContent = `${key === 'nodeSize' || key === 'link' ? (value / 100).toFixed(1) : value}${suffix}`; }));
     document.querySelectorAll('[data-graph-reset]').forEach((button) => button.addEventListener('click', () => { const section = button.dataset.graphReset; const keys = section === 'filters' ? ['query', 'domain', 'showDomains', 'showTech', 'showProjects', 'depth'] : section === 'display' ? ['showLabels', 'showArrows', 'animate', 'fade', 'nodeSize', 'link'] : section === 'forces' ? ['center', 'repel', 'linkForce', 'distance'] : []; keys.forEach((key) => state[key] = defaults[key]); if (section === 'filters') state.viewPreset = defaults.viewPreset; if (section === 'filters' || section === 'groups') { state.hiddenDomains.clear(); focusNodeId = ''; } focusDepth = state.depth; saveSettings(); if (!archive) return; hydrate(); render(makeData(archive)); })); document.getElementById('graphRestore').addEventListener('click', () => { Object.assign(state, defaults, { pan: { ...defaults.pan } }); state.hiddenDomains.clear(); focusNodeId = ''; focusDepth = 1; saveSettings(); if (!archive) return; hydrate(); render(makeData(archive)); });
    document.getElementById('graphReset').addEventListener('click', resetView); document.getElementById('graphFit').addEventListener('click', fitGraph); document.getElementById('graphZoomIn').addEventListener('click', () => { state.scale = Math.min(4, state.scale * 1.18); saveSettings(); updateView(); }); document.getElementById('graphZoomOut').addEventListener('click', () => { state.scale = Math.max(0.25, state.scale / 1.18); saveSettings(); updateView(); }); document.getElementById('graphFullscreen').addEventListener('click', () => { const stage = document.querySelector('.graph-stage'); if (document.fullscreenElement) document.exitFullscreen(); else stage.requestFullscreen?.(); });
     document.addEventListener('keydown', (event) => { if (event.key === 'Escape') { hideContextMenu(); const detail = document.getElementById('graphDetail'); if (detail && !detail.hidden) detail.querySelector('.graph-detail-close')?.click(); if (mobilePanelQuery?.matches && panelOpen) setPanelOpen(false); return; } if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); document.getElementById('graphSearch').focus(); } const interactive = event.target instanceof HTMLElement && event.target.matches('input,textarea,select,button'); if (interactive) return; if (event.key === '+' || event.key === '=') { state.scale = Math.min(4, state.scale * 1.15); saveSettings(); updateView(); } if (event.key === '-') { state.scale = Math.max(.25, state.scale / 1.15); saveSettings(); updateView(); } if (event.key === 'Home' || event.key === '0') { event.preventDefault(); fitGraph(); return; } const step = event.shiftKey ? 90 : 30; if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'ArrowUp' || event.key === 'ArrowDown') { event.preventDefault(); if (event.key === 'ArrowLeft') state.pan.x += step; if (event.key === 'ArrowRight') state.pan.x -= step; if (event.key === 'ArrowUp') state.pan.y += step; if (event.key === 'ArrowDown') state.pan.y -= step; saveSettings(); updateView(); } });
    document.addEventListener('pointerdown', (event) => { if (!event.target.closest('#graphContextMenu') && !event.target.closest('.graph-node')) hideContextMenu(); }); document.addEventListener('pointerup', () => { window.clearTimeout(touchTimer); touchTimer = 0; });
      svg.addEventListener('wheel', (event) => { event.preventDefault(); const pointer = svgPoint(event); const oldScale = state.scale; const nextScale = Math.max(.25, Math.min(4, oldScale * Math.exp(-event.deltaY * .001))); const graph = { x: 900 + (pointer.x - state.pan.x - 900) / oldScale, y: 550 + (pointer.y - 550 - state.pan.y) / oldScale }; state.scale = nextScale; state.pan = { x: pointer.x - 900 - nextScale * (graph.x - 900), y: pointer.y - 550 - nextScale * (graph.y - 550) }; saveSettings(); updateView(); }, { passive: false }); svg.addEventListener('pointerdown', (event) => { if (event.target.closest('.graph-node')) return; const start = svgPoint(event); document.querySelector('.graph-stage')?.classList.add('is-interacting'); canvasDrag = { start, pan: { ...state.pan } }; svg.setPointerCapture(event.pointerId); }); svg.addEventListener('pointermove', (event) => { if (touchTimer) { window.clearTimeout(touchTimer); touchTimer = 0; } if (drag) { if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 5) { drag.moved = true; suppressClick = true; drag.node.element.classList.add('is-dragging'); highlight(drag.node); } if (!drag.moved) return; const point = graphPoint(event); drag.node.x = point.x; drag.node.y = point.y; positions.set(`${drag.node.type}:${drag.node.id}`, { x: drag.node.x, y: drag.node.y }); drag.node.element.setAttribute('transform', `translate(${drag.node.x} ${drag.node.y})`); edges.forEach(({ a, b, line }) => { line.setAttribute('x1', a.x); line.setAttribute('y1', a.y); line.setAttribute('x2', b.x); line.setAttribute('y2', b.y); }); return; } if (canvasDrag) { const point = svgPoint(event); state.pan = { x: canvasDrag.pan.x + (point.x - canvasDrag.start.x), y: canvasDrag.pan.y + (point.y - canvasDrag.start.y) }; updateView(); } }); const release = () => { window.clearTimeout(touchTimer); touchTimer = 0; const activeDrag = drag; if (activeDrag?.moved) { suppressClick = true; window.setTimeout(() => { suppressClick = false; }, 0); activeDrag.node.element.classList.remove('is-dragging'); highlight(null); alpha = .55; physics(); } activeDrag?.node.element.classList.remove('is-pressed'); if (drag || canvasDrag) saveSettings(); drag = null; canvasDrag = null; document.querySelector('.graph-stage')?.classList.remove('is-interacting'); }; svg.addEventListener('pointerup', release); svg.addEventListener('pointercancel', release); svg.addEventListener('pointerleave', release);
  }
  loadSettings(); loadUrlState(); mobilePanelQuery = window.matchMedia('(max-width: 650px)'); setPanelOpen(!mobilePanelQuery.matches, false); const panelChange = () => syncPanelViewport(); if (mobilePanelQuery.addEventListener) mobilePanelQuery.addEventListener('change', panelChange); else mobilePanelQuery.addListener(panelChange); bind(); syncUrlState(); document.querySelector('.graph-stage')?.setAttribute('aria-busy', 'true'); fetch('mavi-graph.json?v=20261116-knowledge15', { cache: 'force-cache' }).then((response) => { if (!response.ok) throw new Error(`Archive request failed: ${response.status}`); return response.json(); }).then((data) => { archive = data; hydrate(); render(makeData(data)); document.getElementById('graphLoading').hidden = true; document.querySelector('.graph-stage')?.setAttribute('aria-busy', 'false'); document.getElementById('year').textContent = String(new Date().getFullYear()); }).catch(() => { const loading = document.getElementById('graphLoading'); loading.textContent = translate('graph.error'); loading.classList.add('is-error'); document.querySelector('.graph-stage')?.setAttribute('aria-busy', 'false'); document.getElementById('graphCount').textContent = translate('graph.error'); });
  document.addEventListener('mavi-site-language-change', () => { if (!archive) return; hydrate(); render(makeData(archive)); });
})();
