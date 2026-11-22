(() => {
  const grid = document.getElementById('projectGrid');
  const search = document.getElementById('projectSearch');
  const count = document.getElementById('projectCount');
  const empty = document.getElementById('emptyProjects');
  const params = new URLSearchParams(location.search);
  const initialTopic = params.get('topic');
  const initialFamily = params.get('family');
  const initialDomain = params.get('domain');
  const cardsPanel = document.getElementById('projectCardsPanel');
  const treePanel = document.getElementById('projectTreePanel');
  const viewButtons = [...document.querySelectorAll('[data-project-view]')];
  let activeView = params.get('view') || (initialFamily || initialTopic || initialDomain ? 'tree' : 'cards');
  const familyOrder = ['cyber','reverse','ctf','ai','bots','automation','systems','devops','web','mobile','iot','games','research'];
  const familyKeys = Object.fromEntries(familyOrder.map(id => [id,`tree.family.${id}`]));
  const filterFamily = document.getElementById('filterFamily');
  const filterGroup = document.getElementById('filterGroup');
  const filterTechnology = document.getElementById('filterTechnology');
  const filterType = document.getElementById('filterType');
  const filterStatus = document.getElementById('filterStatus');
  const familyAllowed = project => {
    const familyId = selectedFamily;
    const groupId = selectedGroup;
    if (familyId && !(project.familyIds || [project.family]).includes(familyId)) return false;
    if (groupId && !(project.groupIds || [project.topic]).includes(groupId)) return false;
    if (initialDomain) {
      const domain = domains.find(item => item.id === initialDomain);
      const familyIds = domain?.familyIds || [];
      if (!familyIds.some(id => (project.familyIds || [project.family]).includes(id))) return false;
    }
    if (selectedTechnology && !(project.tags || []).includes(selectedTechnology) && !(project.tools || []).includes(selectedTechnology)) return false;
    if (selectedType && project.type !== selectedType) return false;
    if (selectedStatus && project.status !== selectedStatus) return false;
    return true;
  };
  const covers = {
    'ctf-labs':'reverse-engineering.webp','web-security':'reverse-engineering.webp','security-automation':'automation.webp',
    'binary-analysis':'reverse-engineering.webp','script-analysis':'reverse-engineering.webp','memory-analysis':'reverse-engineering.webp',
    'reverse-engineering-tools':'reverse-engineering.webp','firmware-analysis':'iot-hardware.webp','android-reversing':'mobile-apps.webp',
    'network-utilities':'automation.webp','linux-infrastructure':'automation.webp','cloud-operations':'automation.webp',
    'web-data':'automation.webp','desktop-automation':'automation.webp','developer-tools':'automation.webp','community-tools':'automation.webp',
    'android-apps':'mobile-apps.webp','wireless-communications':'iot-hardware.webp',
    'serial-hardware':'iot-hardware.webp','embedded-sensors':'iot-hardware.webp','raspberry-pi':'iot-hardware.webp',
    'ai-agents':'game-development.webp','game-development':'game-development.webp'
  };
  let projects = [];
  let groups = [];
  let domains = [];
  let familyCatalog = [];
  let selectedFamily = initialFamily || '';
  let selectedGroup = initialTopic || '';
  let selectedTechnology = params.get('technology') || '';
  let selectedType = params.get('type') || '';
  let selectedStatus = params.get('status') || '';
  search.value = params.get('q') || '';
  const i18n = () => window.MaviSiteI18n;
  const current = project => i18n()?.project(project) || project;
  const tr = (key, fallback) => i18n()?.t(key) || fallback;
  const label = id => i18n()?.category(id) || id;
  function populateFilters() {
    if (filterFamily) {
      filterFamily.replaceChildren(new Option(tr('tree.allFamilies','Toutes les familles'),''));
      familyOrder.forEach(id => filterFamily.add(new Option(i18n()?.t(familyKeys[id])||id,id)));
      filterFamily.value=selectedFamily;
    }
    if (filterGroup) {
      filterGroup.replaceChildren(new Option(tr('tree.allGroups','Tous les groupes'),''));
      [...new Set([...groups.map(group=>group.id),...projects.flatMap(project=>project.groupIds||[project.topic])])].sort().forEach(id=>filterGroup.add(new Option(label(id),id)));
      filterGroup.value=selectedGroup;
    }
    if (filterTechnology) {
      filterTechnology.replaceChildren(new Option(tr('tree.allTechnologies','Toutes les technologies'),''));
      [...new Set(projects.flatMap(project=>project.tools||[]))].sort((a,b)=>a.localeCompare(b)).forEach(value=>filterTechnology.add(new Option(value,value)));
      filterTechnology.value=selectedTechnology;
    }
    if (filterType) filterType.value=selectedType;
    if (filterStatus) filterStatus.value=selectedStatus;
  }
  function setView(view, updateUrl = true) {
    activeView = view === 'tree' ? 'tree' : 'cards';
    if (cardsPanel) cardsPanel.hidden = activeView !== 'cards';
    if (treePanel) treePanel.hidden = activeView !== 'tree';
    viewButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.projectView === activeView)));
    if (updateUrl) {
      const url = new URL(location.href);
      if (activeView === 'cards') {
        url.searchParams.delete('view');
        url.searchParams.delete('family');
        url.searchParams.delete('topic');
        url.searchParams.delete('domain');
      } else url.searchParams.set('view', 'tree');
      history.replaceState({}, '', url);
    }
  }
  const node = (tag, className, value) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (value !== undefined) element.textContent = value;
    return element;
  };

  function makeCard(project, index) {
    const p = current(project);
    const article = node('article', 'project-card');
    const familyId = project.familyIds?.[0] || project.family;
    const family = familyCatalog.find(entry => entry.id === familyId);
    article.dataset.family = familyId || 'default';
    article.style.setProperty('--card-accent', family?.accent || '#a9ff70');
    article.dataset.search = [p.title, project.title, p.summary, project.summary, p.kind, ...(p.tools || []), ...(project.tools || []), label(project.topic), ...(project.categories || []).map(label)].join(' ').toLocaleLowerCase(i18n()?.language || 'fr');
    article.dataset.slug = project.slug;
    const link = node('a', 'project-card-link');
    link.href = `projects/${encodeURIComponent(project.slug)}/`;
    link.setAttribute('aria-label', (tr('card.read', 'Lire le projet {title}')).replace('{title}', p.title));
    const imageWrap = node('div', 'project-card-image');
    const image = document.createElement('img');
    image.src = `./assets/project-covers/${project.cover || covers[project.topic] || 'reverse-engineering.webp'}`;
    image.alt = '';
    image.loading = 'lazy'; image.decoding = 'async';
    imageWrap.append(image, node('span', 'project-card-image-index', project.spotlightRank ? `TOP 10 · ${String(project.spotlightRank).padStart(2,'0')}` : String(index + 1).padStart(2,'0')));
    const body = node('div', 'project-card-body');
    const eyebrow = node('p', 'project-card-topic', label(project.topic));
    const title = node('h3', '', p.title);
    const summary = node('p', 'project-card-summary', p.summary);
    const foot = node('div', 'project-card-foot');
    foot.append(node('span', '', p.state), node('b', '', '↗'));
    foot.lastElementChild.setAttribute('aria-hidden','true');
    body.append(eyebrow,title,summary,foot);
    link.append(imageWrap,body); article.append(link);
    return article;
  }

  function makeTree() {
    grid.replaceChildren();
    const fragment = document.createDocumentFragment();
    familyOrder.forEach((familyId, familyIndex) => {
      const familyProjects = projects.filter(project => (project.familyIds || [project.family]).includes(familyId));
      if (!familyProjects.length) return;
      const familyData = familyCatalog.find(entry => entry.id === familyId);
      const family = node('details','project-family');
      family.dataset.family = familyId;
      family.style.setProperty('--family-accent', familyData?.accent || '#a9ff70');
      family.open = initialFamily === familyId || Boolean(initialDomain && familyProjects.some(familyAllowed)) || familyProjects.some(project => project.topic === initialTopic) || groups.some(group=>group.id===initialTopic&&(group.familyIds||[]).includes(familyId));
      const summary = node('summary','project-family-summary');
      summary.append(node('span','project-family-index',String(familyIndex + 1).padStart(2,'0')),
        node('span','project-family-title',i18n()?.t(familyKeys[familyId]) || familyId),
        node('span','project-family-count',`${familyProjects.length} · ${tr('projects.items','projects')}`),node('span','project-family-toggle','+'));
      family.append(summary);
      const topics = [...new Set([...groups.filter(group=>(group.familyIds||[]).includes(familyId)).map(group=>group.id),...familyProjects.flatMap(project => project.groupIds || [project.topic])])].sort((a,b) => label(a).localeCompare(label(b), i18n()?.language || 'fr'));
      topics.forEach(topicId => {
        const topicProjects = familyProjects.filter(project => (project.groupIds || [project.topic]).includes(topicId));
        const topic = node('details','project-topic'); topic.dataset.topic = topicId;
        topic.style.setProperty('--group-accent', familyData?.accent || '#a9ff70');
        topic.open = topicId === initialTopic;
        const topicSummary = node('summary','project-topic-summary');
        topicSummary.append(node('span','project-topic-title',label(topicId)),node('span','project-topic-count',String(topicProjects.length).padStart(2,'0')),node('span','project-topic-toggle','+'));
        const cards = node('div','project-grid');
        topicProjects.forEach(project => cards.append(makeCard(project, projects.indexOf(project))));
        if (!topicProjects.length) cards.append(node('p','tree-pending-review',tr('tree.pendingReview','Entrées conservées en brouillon jusqu’à vérification des sources.')));
        topic.append(topicSummary,cards); family.append(topic);
      });
      fragment.append(family);
    });
    grid.append(fragment);
  }

  function applySearch(updateUrl = true) {
    const term = search.value.trim().toLocaleLowerCase(i18n()?.language || 'fr');
    let visible = 0;
    grid.querySelectorAll('.project-family').forEach(family => {
      let familyVisible = 0;
      family.querySelectorAll('.project-topic').forEach(topic => {
        let topicVisible = 0;
        topic.querySelectorAll('.project-card').forEach(card => {
          const project = projects.find(entry => entry.slug === card.dataset.slug);
          const match = familyAllowed(project || {}) && (!term || card.dataset.search.includes(term));
          card.hidden = !match;
          if (match) { visible++; topicVisible++; familyVisible++; }
        });
        const pendingTopic = topic.querySelector('.tree-pending-review') && !term;
        topic.hidden = topicVisible === 0 && !pendingTopic;
        if (term && topicVisible) topic.open = true;
      });
      const pendingSelectedGroup = selectedGroup && family.querySelector(`.project-topic[data-topic="${CSS.escape(selectedGroup)}"] .tree-pending-review`);
      family.hidden = familyVisible === 0 && !pendingSelectedGroup;
      if (term && familyVisible) family.open = true;
    });
    count.textContent = tr('count.projects','{visible} sur {total} projets').replace('{visible}',String(visible)).replace('{total}',String(projects.length));
    empty.hidden = visible !== 0;
    if (updateUrl) {
      const url = new URL(location.href);
      term ? url.searchParams.set('q',term) : url.searchParams.delete('q');
      const setParam=(key,value)=>value?url.searchParams.set(key,value):url.searchParams.delete(key);
      setParam('family',selectedFamily);setParam('topic',selectedGroup);setParam('type',selectedType);setParam('status',selectedStatus);setParam('technology',selectedTechnology);
      history.replaceState({},'',url);
    }
  }

  async function start() {
    try {
      const response = await fetch('mavi-projects.json',{cache:'no-store'});
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const archive = await response.json();
      if (!Array.isArray(archive.projects)) throw new Error('Archive invalide');
      projects = archive.projects;
      groups = archive.groups || [];
      domains = archive.domains || [];
      familyCatalog = Array.isArray(archive.families) ? archive.families : familyOrder.map(id => ({ id, accent: '#a9ff70' }));
      populateFilters();
      const archiveCount = document.getElementById('archiveProjectCount');
      if (archiveCount) archiveCount.textContent = String(projects.length).padStart(2,'0');
      makeTree(); applySearch(false); setView(activeView, false);
    } catch {
      count.textContent = tr('load.error','Impossible de charger les projets');
      empty.hidden = false; empty.textContent = tr('load.errorCopy','L’archive de projets ne peut pas être chargée.');
    }
  }

  search.addEventListener('input', () => {
    if (search.value.trim() && activeView === 'cards') setView('tree');
    applySearch();
  });
  viewButtons.forEach(button => button.addEventListener('click', () => setView(button.dataset.projectView)));
  [filterFamily,filterGroup,filterTechnology,filterType,filterStatus].filter(Boolean).forEach(select=>select.addEventListener('change',()=>{
    if(select===filterFamily)selectedFamily=select.value;
    if(select===filterGroup)selectedGroup=select.value;
    if(select===filterTechnology)selectedTechnology=select.value;
    if(select===filterType)selectedType=select.value;
    if(select===filterStatus)selectedStatus=select.value;
    if(activeView==='cards')setView('tree');
    applySearch();
    if(selectedFamily){const family=grid.querySelector(`.project-family[data-family="${CSS.escape(selectedFamily)}"]`);if(family)family.open=true;}
    if(selectedGroup){const group=grid.querySelector(`.project-topic[data-topic="${CSS.escape(selectedGroup)}"]`);if(group)group.open=true;}
  }));
  document.addEventListener('mavi-site-language-change', () => { if (projects.length) { populateFilters(); makeTree(); applySearch(false); } });
  document.getElementById('year').textContent = new Intl.DateTimeFormat('fr-FR',{year:'numeric'}).format(new Date());
  start();
})();
