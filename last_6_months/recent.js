(() => {
  const grid = document.getElementById('recentProjectGrid');
  const empty = document.getElementById('recentEmpty');
  const windowLabel = document.getElementById('recentWindow');
  const countLabel = document.getElementById('recentCount');
  let archive = null;

  const language = () => window.MaviSiteI18n?.language || document.documentElement.lang || 'fr';
  const t = (key, fallback = key) => window.MaviSiteI18n?.t(key) || fallback;
  const project = item => window.MaviSiteI18n?.project(item) || item;
  const category = id => window.MaviSiteI18n?.category(id) || id;
  const parseDate = value => new Date(`${value}${value.length === 7 ? '-01' : ''}T12:00:00`);

  function getWindow(now = new Date()) {
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    const start = new Date(now.getFullYear(), now.getMonth() - 6, 1);
    const targetDay = Math.min(now.getDate(), new Date(now.getFullYear(), now.getMonth() - 5, 0).getDate());
    start.setDate(targetDay);
    return { start, end };
  }

  function dateRange(record) {
    const date = parseDate(record.activityDate);
    if (record.precision === 'month') return { start: new Date(date.getFullYear(), date.getMonth(), 1), end: new Date(date.getFullYear(), date.getMonth() + 1, 0) };
    return { start: date, end: date };
  }

  function formatDate(record) {
    const date = parseDate(record.activityDate);
    const options = record.precision === 'month' ? { month: 'short', year: 'numeric' } : { day: 'numeric', month: 'short', year: 'numeric' };
    return new Intl.DateTimeFormat(language(), options).format(date).replaceAll('.', '');
  }

  function makeCard(source, record, index) {
    const item = project(source);
    const article = document.createElement('article');
    article.className = 'project-card';
    article.dataset.slug = source.slug;
    const link = document.createElement('a');
    link.className = 'project-card-link';
    link.href = `projects/${encodeURIComponent(source.slug)}/`;
    const readLabel = t('card.read', 'Lire le projet {title}').replace('{title}', item.title);
    link.setAttribute('aria-label', readLabel);
    const imageWrap = document.createElement('div');
    imageWrap.className = 'project-card-image';
    const image = document.createElement('img');
    image.src = `./assets/project-covers/${source.cover || 'reverse-engineering.webp'}`;
    image.alt = '';
    image.loading = index < 3 ? 'eager' : 'lazy';
    image.decoding = 'async';
    const date = document.createElement('span');
    date.className = 'project-card-image-index';
    date.textContent = formatDate(record);
    imageWrap.append(image, date);
    const body = document.createElement('div');
    body.className = 'project-card-body';
    const topic = document.createElement('p');
    topic.className = 'project-card-topic';
    topic.textContent = category(source.topic);
    const title = document.createElement('h3');
    title.textContent = item.title;
    const summary = document.createElement('p');
    summary.className = 'project-card-summary';
    summary.textContent = item.summary;
    const foot = document.createElement('div');
    foot.className = 'project-card-foot';
    const status = document.createElement('span');
    status.textContent = item.state;
    const arrow = document.createElement('b');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '↗';
    foot.append(status, arrow);
    body.append(topic, title, summary, foot);
    link.append(imageWrap, body);
    article.append(link);
    return article;
  }

  function render() {
    if (!archive || !grid) return;
    const { start, end } = getWindow();
    const dateFormatter = new Intl.DateTimeFormat(language(), { day: 'numeric', month: 'short', year: 'numeric' });
    windowLabel.textContent = `${dateFormatter.format(start).replaceAll('.', '')} — ${dateFormatter.format(end).replaceAll('.', '')}`;
    const projects = Array.isArray(archive.projects) ? archive.projects : [];
    const bySlug = new Map(projects.map(item => [item.slug, item]));
    const visible = archive.items
      .map(record => ({ record, source: bySlug.get(record.slug), dates: dateRange(record) }))
      .filter(item => item.source && item.dates.end >= start && item.dates.start <= end)
      .sort((a, b) => b.dates.start - a.dates.start || b.dates.end - a.dates.end);
    const fragment = document.createDocumentFragment();
    visible.forEach(({ source, record }, index) => fragment.append(makeCard(source, record, index)));
    grid.replaceChildren(fragment);
    empty.hidden = visible.length > 0;
    countLabel.textContent = t('recent.count', '{count} projets documentés').replace('{count}', new Intl.NumberFormat(language()).format(visible.length));
  }

  async function start() {
    try {
      const [recentResponse, projectsResponse] = await Promise.all([
        fetch('last_6_months/recent.json', { cache: 'no-store' }),
        fetch('mavi-projects.json', { cache: 'no-store' }),
      ]);
      if (!recentResponse.ok || !projectsResponse.ok) throw new Error('Archive indisponible');
      const [recentData, projectData] = await Promise.all([recentResponse.json(), projectsResponse.json()]);
      archive = { ...recentData, projects: projectData.projects };
      render();
    } catch {
      grid.replaceChildren();
      empty.hidden = false;
      empty.textContent = t('recent.empty', 'Aucune activité de projet documentée ne figure encore sur cette période.');
      countLabel.textContent = '—';
    }
  }

  document.addEventListener('mavi-site-language-change', render);
  document.getElementById('year').textContent = new Intl.DateTimeFormat('fr-FR', { year: 'numeric' }).format(new Date());
  start();
})();
