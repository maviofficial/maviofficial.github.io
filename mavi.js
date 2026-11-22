(() => {
  const families = [
    { id:'cyber', key:'tree.family.cyber', cover:'family-cyber.webp', accent:'#ff607a', secondary:'#57cfff' },
    { id:'reverse', key:'tree.family.reverse', cover:'family-reverse.webp', accent:'#54e5ce', secondary:'#69c9ff' },
    { id:'ctf', key:'tree.family.ctf', cover:'family-ctf.webp', accent:'#ff9a62', secondary:'#ffcf70' },
    { id:'ai', key:'tree.family.ai', cover:'family-ai.webp', accent:'#bd91ff', secondary:'#55d8ff' },
    { id:'bots', key:'tree.family.bots', cover:'family-bots-v2.webp', accent:'#64caff', secondary:'#54e5ce' },
    { id:'automation', key:'tree.family.automation', cover:'family-automation.webp', accent:'#ffb35c', secondary:'#54e5ce' },
    { id:'systems', key:'tree.family.systems', cover:'family-systems.webp', accent:'#7aa8ff', secondary:'#64caff' },
    { id:'devops', key:'tree.family.devops', cover:'family-devops.webp', accent:'#c3ee67', secondary:'#55d8ff' },
    { id:'web', key:'tree.family.web', cover:'family-web.webp', accent:'#55d8ff', secondary:'#64caff' },
    { id:'mobile', key:'tree.family.mobile', cover:'family-mobile.webp', accent:'#d38cff', secondary:'#c084fc' },
    { id:'iot', key:'tree.family.iot', cover:'family-iot.webp', accent:'#58efd0', secondary:'#a3ef71' },
    { id:'games', key:'tree.family.games', cover:'family-games.webp', accent:'#ff6ea8', secondary:'#bd91ff' },
    { id:'research', key:'tree.family.research', cover:'family-research.webp', accent:'#ffd166', secondary:'#ffb35c' },
  ];
  let familyCatalog = families;
  let archive = null;
  let featuredIndex = 0;

  const i18n = () => window.MaviSiteI18n;
  const labelTopic = (id) => i18n()?.category(id) || id;

  function setupWelcomeMatrix() {
    let title = document.querySelector('.home-hero h1 em');
    if (!title) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const glyphs = '01アイウエオカキクケコサシスセソABCDEFGHIJKLMNOPQRSTUVWXYZ#$%';
    let frame = 0;
    let resizeObserver = null;
    let resizeTimer = 0;

    function prepareWord() {
      cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      title = document.querySelector('.home-hero h1 em');
      if (!title) return;
      const word = title.textContent.trim();
      if (!word) return;
      title.classList.remove('is-matrix-normal');
      title.replaceChildren();
      title.setAttribute('aria-label', word);

      const text = document.createElement('span');
      text.className = 'matrix-word-text';
      text.setAttribute('aria-hidden', 'true');
      const letterRefs = [...word].map((character, index) => {
        const letter = document.createElement('span');
        letter.className = 'matrix-word-letter';
        letter.dataset.index = String(index);
        letter.textContent = character;
        text.append(letter);
        return letter;
      });
      const canvas = document.createElement('canvas');
      canvas.className = 'matrix-word-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      title.append(text, canvas);

      const start = () => {
        cancelAnimationFrame(frame);
        if (reducedMotion.matches) {
          canvas.hidden = true;
          title.classList.remove('is-matrix-normal');
          text.style.opacity = '1';
          return;
        }
        canvas.hidden = false;

        const bounds = title.getBoundingClientRect();
        const width = Math.max(1, bounds.width);
        const height = Math.max(1, bounds.height);
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const pad = Math.max(72, height * 1.1);
        canvas.style.left = `${-pad}px`;
        canvas.style.top = `${-pad}px`;
        canvas.style.width = `calc(100% + ${pad * 2}px)`;
        canvas.style.height = `calc(100% + ${pad * 2}px)`;
        canvas.width = Math.round((width + pad * 2) * dpr);
        canvas.height = Math.round((height + pad * 2) * dpr);

        const buffer = document.createElement('canvas');
        buffer.width = canvas.width;
        buffer.height = canvas.height;
        const sample = buffer.getContext('2d', { willReadFrequently: true });
        const style = getComputedStyle(letterRefs.find(letter => /\S/.test(letter.textContent)) || text);
        const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        sample.font = font;
        sample.textBaseline = 'middle';
        sample.textAlign = 'left';
        const letterBoxes = letterRefs.map((letter, index) => {
          const box = letter.getBoundingClientRect();
          return {
            index,
            character: letter.textContent,
            x: (box.left - bounds.left + pad) * dpr,
            y: (box.top - bounds.top + pad + box.height / 2) * dpr,
            width: box.width * dpr,
            height: box.height * dpr
          };
        });
        sample.fillStyle = '#ffffff';
        letterBoxes.forEach(box => {
          if (/\S/.test(box.character)) sample.fillText(box.character, box.x, box.y);
        });

        const pixels = sample.getImageData(0, 0, buffer.width, buffer.height).data;
        const particles = [];
        const stride = Math.max(2, Math.round(2.35 * dpr));
        for (let y = 0; y < buffer.height; y += stride) {
          for (let x = 0; x < buffer.width; x += stride) {
            if (pixels[(y * buffer.width + x) * 4 + 3] < 110) continue;
            const letterBox = letterBoxes.find(box => x >= box.x - stride && x <= box.x + box.width + stride && y >= box.y - box.height * .7 && y <= box.y + box.height * .7);
            if (!letterBox) continue;
            const angle = Math.random() * Math.PI * 2;
            // Keep most of the word anchored while small, independent fragments
            // break away over a slower Matrix-like cycle.
            const core = Math.random() < .72;
            const distance = 10 + Math.random() * Math.max(20, height * .44);
            const period = 5000 + Math.random() * 4200;
            const glyph = !core && Math.random() < .18;
            particles.push({
              x: x / dpr, y: y / dpr,
              dx: Math.cos(angle) * distance,
              dy: glyph
                ? Math.abs(Math.sin(angle)) * distance + 7 + Math.random() * Math.max(6, height * .16)
                : Math.sin(angle) * distance,
              core,
              period,
              phase: Math.random() * period,
              reformAt: Math.random() * .82,
              scatterTime: 760 + Math.random() * 460,
              gatherTime: 850 + Math.random() * 500,
              size: stride / dpr * (1.05 + Math.random() * .35),
              color: ['#76ff03', '#76ff03', '#39ff14', '#82ff1a', '#76ff03'][Math.floor(Math.random() * 5)],
              glyph: glyph ? glyphs[Math.floor(Math.random() * glyphs.length)] : ''
            });
          }
        }

        const context = canvas.getContext('2d');
        context.setTransform(dpr, 0, 0, dpr, 0, 0);
        context.textBaseline = 'middle';
        const mono = getComputedStyle(document.documentElement).getPropertyValue('--mono').trim() || 'monospace';
        const fragmentFont = `${Math.max(10, Math.min(16, height * .24))}px ${mono}`;
        // A quiet typographic underlay keeps the word readable while the
        // brighter sampled fragments break away and reform above it.
        // Keep the canvas as the only animated rendering of the word. A faint
        // DOM copy here looked like a second, blurred title during transitions.
        text.style.opacity = '0';
        const epoch = performance.now();
        const matrixDuration = 10000;
        const dissolveDuration = 1700;
        const normalDuration = 1700;
        const reformDuration = 3000;
        const handoffDuration = 900;
        const cycleDuration = matrixDuration + dissolveDuration + normalDuration + reformDuration;

        const draw = now => {
          if (reducedMotion.matches) {
            canvas.hidden = true;
            title.classList.remove('is-matrix-normal');
            text.style.opacity = '1';
            cancelAnimationFrame(frame);
            return;
          }
          if (!canvas.isConnected) return;
          context.clearRect(0, 0, width + pad * 2, height + pad * 2);
          const cycleTime = (now - epoch) % cycleDuration;
          const dissolveStart = matrixDuration;
          const normalStart = dissolveStart + dissolveDuration;
          const reformStart = normalStart + normalDuration;
          const inDissolve = cycleTime >= dissolveStart && cycleTime < normalStart;
          const inNormal = cycleTime >= normalStart && cycleTime < reformStart;
          const inReform = cycleTime >= reformStart;
          const dissolveProgress = inDissolve ? (cycleTime - dissolveStart) / dissolveDuration : 0;
          const reformProgress = inReform ? (cycleTime - reformStart) / reformDuration : 0;
          const dissolveEase = dissolveProgress * dissolveProgress * (3 - 2 * dissolveProgress);
          const assemblyEase = reformProgress * reformProgress * (3 - 2 * reformProgress);
          const handoffProgress = Math.min(1, cycleTime / handoffDuration);
          const handoffEase = handoffProgress * handoffProgress * (3 - 2 * handoffProgress);
          title.classList.toggle('is-matrix-normal', inNormal || inDissolve || inReform);
          canvas.hidden = inNormal;

          if (inNormal) {
            text.style.opacity = '1';
            frame = requestAnimationFrame(draw);
            return;
          }
          // Cross-fade between the crisp word and its particles. The text is
          // never removed first: it hands off to the canvas continuously.
          if (inDissolve) text.style.opacity = String(dissolveEase);
          else if (inReform) text.style.opacity = String(1 - assemblyEase);
          else text.style.opacity = '0';

          for (let index = 0; index < particles.length; index++) {
            const particle = particles[index];
            if (inReform) {
              if (assemblyEase < particle.reformAt) continue;
              const rawReveal = (assemblyEase - particle.reformAt) / (1 - particle.reformAt);
              const reveal = Math.max(0, Math.min(1, rawReveal));
              context.globalAlpha = reveal * reveal * (3 - 2 * reveal);
              context.fillStyle = particle.color;
              context.fillRect(particle.x, particle.y, particle.size, particle.size);
              continue;
            }
            const elapsed = (now - epoch + particle.phase) % particle.period;
            let progress = 0;
            let returning = false;
            if (!particle.core && elapsed < particle.scatterTime) {
              const raw = elapsed / particle.scatterTime;
              progress = raw * raw * (3 - 2 * raw);
            } else if (!particle.core && elapsed < particle.scatterTime + particle.gatherTime) {
              returning = true;
              const raw = (elapsed - particle.scatterTime) / particle.gatherTime;
              progress = 1 - raw * raw * (3 - 2 * raw);
            }
            // After the assembled word, let the live particle motion pick up
            // gradually instead of jumping to each particle's random phase.
            if (cycleTime < handoffDuration) progress *= handoffEase;
            if (inDissolve) {
              progress = Math.max(progress, dissolveProgress);
              returning = false;
            }
            const jitter = progress ? Math.sin(now / 75 + index * 2.31) * 1.8 * progress : 0;
            const x = particle.x + particle.dx * progress + jitter;
            const y = particle.y + particle.dy * progress + Math.cos(now / 91 + index * 1.73) * 1.4 * progress;
            const alpha = (returning ? .7 + progress * .26 : (progress ? .78 + progress * .18 : .92)) * (inDissolve ? 1 - dissolveProgress : 1);
            context.globalAlpha = alpha;
            context.fillStyle = particle.color;
            context.strokeStyle = particle.color;
            if (progress > .12) {
              context.lineWidth = 1.15;
              context.beginPath();
              context.moveTo(x - particle.dx * progress * .16, y - particle.dy * progress * .16);
              context.lineTo(x, y);
              context.stroke();
            }
            if (particle.glyph && progress > .24) {
              context.font = `600 ${fragmentFont}`;
              const glyphFrame = Math.floor(now / 230 + index * 1.37);
              context.fillText(glyphs[(glyphFrame % glyphs.length + glyphs.length) % glyphs.length], x, y);
            } else {
              context.fillRect(x, y, particle.size, particle.size);
            }
          }
          context.globalAlpha = 1;
          frame = requestAnimationFrame(draw);
        };

        if (particles.length) frame = requestAnimationFrame(draw);
      };

      document.fonts?.ready.then(start) || start();
      resizeObserver = new ResizeObserver(() => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(start, 100);
      });
      resizeObserver.observe(title);
    }

    prepareWord();
    document.addEventListener('mavi-site-language-change', prepareWord);
    reducedMotion.addEventListener?.('change', prepareWord);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(frame);
      else prepareWord();
    });
  }

  function reveal(elements) {
    const items = elements.filter(Boolean);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      items.forEach(item => item.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }), { threshold: 0.08, rootMargin: '0px 0px -16px 0px' });
    items.forEach(item => observer.observe(item));
  }

  function renderFamilies(data) {
    const target = document.getElementById('homeDomains') || document.getElementById('projectFamilyDeck');
    if (!target) return;
    const selectedFamily = target.querySelector('.family-deck-card.is-active')?.dataset.family
      || new URLSearchParams(location.search).get('family');
    const fragment = document.createDocumentFragment();
    const familyProjects = familyCatalog.map((family, index) => {
      const projects = data.projects.filter(project => (project.familyIds || [project.family]).includes(family.id));
      const groupCounts = [...projects.reduce((counts, project) => {
        if (project.topic) counts.set(project.topic, (counts.get(project.topic) || 0) + 1);
        return counts;
      }, new Map())];
      const topics = groupCounts.map(([topic]) => topic);
      const article = document.createElement('article');
      article.className = 'family-deck-card';
      article.id = `family-card-${family.id}`;
      article.style.setProperty('--family-accent', family.accent);
      article.style.setProperty('--family-secondary', family.secondary);
      article.dataset.family = family.id;
      const link = document.createElement('a');
      link.className = 'family-deck-link';
      link.href = `./projects/?family=${encodeURIComponent(family.id)}`;
      link.setAttribute('aria-label', `${i18n()?.t(family.key) || family.id}, ${projects.length} projets — ${i18n()?.t('home.familyAction') || 'Explorer la famille'}`);
      const art = document.createElement('span');
      art.className = 'family-deck-art';
      const image = document.createElement('img');
       image.src = `./assets/mavi/families/${family.cover}`;
      image.alt = '';
      image.loading = 'lazy';
      image.width = 1536;
      image.height = 1024;
      art.append(image);
      const body = document.createElement('span');
      body.className = 'family-deck-body';
      const eyebrow = document.createElement('span');
      eyebrow.className = 'family-deck-eyebrow';
      eyebrow.textContent = i18n()?.t('home.familyLabel') || 'EXPLORER PAR FAMILLE';
      const count = document.createElement('small');
      count.className = 'family-deck-count';
      count.textContent = `${String(projects.length).padStart(2, '0')} ${i18n()?.t('home.familyProjects') || 'projets'}`;
      const title = document.createElement('strong');
      title.className = 'family-deck-title';
      title.textContent = i18n()?.t(family.key) || family.id;
      const preview = document.createElement('span');
      preview.className = 'family-deck-topics';
      preview.textContent = topics.slice(0, 4).map(labelTopic).join('  ·  ');
      const groups = document.createElement('span');
      groups.className = 'family-deck-groups';
      groups.setAttribute('aria-label', i18n()?.t('home.familyGroups') || 'Groupes techniques');
      groupCounts.forEach(([topic, count]) => {
        const group = document.createElement('span');
        group.className = 'family-deck-group';
        const projectUnit = i18n()?.t(count === 1 ? 'home.familyProject' : 'home.familyProjects') || (count === 1 ? 'projet' : 'projets');
        group.setAttribute('aria-label', `${labelTopic(topic)} — ${count} ${projectUnit}`);
        const name = document.createElement('span');
        name.className = 'family-deck-group-name';
        name.textContent = labelTopic(topic);
        const total = document.createElement('b');
        total.textContent = String(count).padStart(2, '0');
        total.setAttribute('aria-hidden', 'true');
        group.append(name, total);
        groups.append(group);
      });
      article.dataset.groupCount = String(groupCounts.length);
      const artAdjustment = groupCounts.length <= 1 ? 42 : groupCounts.length === 2 ? 20 : groupCounts.length >= 5 ? -12 : 0;
      article.style.setProperty('--family-art-adjust', `${artAdjustment}px`);
      const action = document.createElement('span');
      action.className = 'family-deck-action';
      const actionLabel = document.createElement('span');
      actionLabel.className = 'family-deck-action-label';
      actionLabel.textContent = i18n()?.t('home.familyAction') || 'Explorer la famille';
      const arrow = document.createElement('b');
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '→';
      action.append(actionLabel, arrow);
      body.append(eyebrow, title, preview, groups, count, action);
      link.append(art, body);
      article.append(link);
      fragment.append(article);
      return { family, projects, topics, index };
    });

    const shell = document.createElement('div');
    shell.className = 'family-deck-shell';
    const deck = document.createElement('div');
    deck.className = 'family-deck';
    deck.setAttribute('aria-label', i18n()?.t('home.familyCarousel') || 'Familles de projets');
    const cardStack = document.createElement('div');
    cardStack.className = 'family-deck-stack';
    cardStack.append(fragment);
    const tabs = document.createElement('div');
    tabs.className = 'family-deck-tabs';
    tabs.setAttribute('aria-label', i18n()?.t('home.familyChoose') || 'Choisir une famille');
    const tabButtons = Array.from({ length: familyCatalog.length - 1 }, (_, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'family-deck-tab';
      const label = document.createElement('span');
      button.append(label);
      button.setAttribute('aria-controls', `family-card-${familyCatalog[index + 1].id}`);
      button.style.setProperty('--tab-order', String(index + 1));
      button.style.setProperty('--tab-x', `${index * 28}px`);
      button.style.setProperty('--tab-y', '0px');
      button.addEventListener('click', () => setFamily(Number(button.dataset.index)));
      const previewFamily = () => {
        const card = cardStack.children[Number(button.dataset.index)];
        card?.classList.add('is-preview');
      };
      const clearPreview = () => cardStack.querySelectorAll('.is-preview').forEach(card => card.classList.remove('is-preview'));
      button.addEventListener('pointerenter', previewFamily);
      button.addEventListener('pointerleave', clearPreview);
      button.addEventListener('focus', previewFamily);
      button.addEventListener('blur', clearPreview);
      tabs.append(button);
      return button;
    });
    deck.append(cardStack, tabs);
    const controls = document.createElement('div');
    controls.className = 'family-deck-controls';
    const position = document.createElement('span');
    position.className = 'family-deck-position';
    position.setAttribute('aria-live', 'polite');
    const dots = document.createElement('div');
    dots.className = 'family-deck-dots';
    familyCatalog.forEach((family, index) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'family-deck-dot';
      dot.style.setProperty('--family-accent', family.accent);
      dot.setAttribute('aria-label', `${index + 1}. ${i18n()?.t(family.key) || family.id}`);
      dot.setAttribute('aria-controls', `family-card-${family.id}`);
      dot.innerHTML = '<span aria-hidden="true"></span>';
      dot.addEventListener('click', () => setFamily(index));
      dots.append(dot);
    });
    const arrows = document.createElement('div');
    arrows.className = 'family-deck-arrows';
    const previous = document.createElement('button');
    previous.type = 'button'; previous.className = 'deck-arrow'; previous.textContent = '←';
    previous.setAttribute('aria-label', i18n()?.t('home.familyPrevious') || i18n()?.t('home.carouselPrevious') || 'Famille précédente');
    previous.addEventListener('click', () => setFamily(familyIndex - 1));
    const next = document.createElement('button');
    next.type = 'button'; next.className = 'deck-arrow'; next.textContent = '→';
    next.setAttribute('aria-label', i18n()?.t('home.familyNext') || i18n()?.t('home.carouselNext') || 'Famille suivante');
    next.addEventListener('click', () => setFamily(familyIndex + 1));
    arrows.append(previous, next);
    controls.append(position, dots, arrows);
    shell.append(deck, controls);
    let familyIndex = 0;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let rotationTimer = null;
    const pauseRotation = () => {
      clearTimeout(rotationTimer);
      rotationTimer = null;
    };
    const scheduleRotation = () => {
      pauseRotation();
      if (reducedMotion.matches || document.visibilityState !== 'visible' || deck.matches(':hover') || shell.contains(document.activeElement)) return;
      rotationTimer = setTimeout(() => setFamily(familyIndex + 1), 5000);
    };
    let measureDeck = () => {};
    const setFamily = (requested) => {
      familyIndex = (requested + familyCatalog.length) % familyCatalog.length;
      const viewportWidth = document.documentElement.clientWidth;
      const compactStack = viewportWidth <= 900;
      const stackStep = viewportWidth <= 420 ? 12 : viewportWidth <= 900 ? 16 : viewportWidth <= 1199 ? 24 : 28;
      const stackRise = compactStack ? 8 : 12;
      [...cardStack.children].forEach((card, index) => {
        const distance = (index - familyIndex + familyCatalog.length) % familyCatalog.length;
        card.hidden = false;
        card.classList.toggle('is-active', distance === 0);
        card.classList.remove('is-preview');
        card.style.setProperty('--stack-order', String(distance));
        card.style.setProperty('--stack-x', `${distance * stackStep}px`);
        card.style.setProperty('--stack-y', `${distance * -stackRise}px`);
        card.setAttribute('aria-hidden', String(distance !== 0));
        card.inert = distance !== 0;
        const anchor = card.querySelector('a');
        if (anchor) anchor.tabIndex = distance === 0 ? 0 : -1;
      });
      tabButtons.forEach((button, slot) => {
        const targetIndex = (familyIndex + slot + 1) % familyCatalog.length;
        const family = familyCatalog[targetIndex];
        button.dataset.index = String(targetIndex);
        const label = i18n()?.t(family.key) || family.id;
        button.querySelector('span').textContent = label;
        button.style.setProperty('--family-tab-accent', family.accent);
        button.style.setProperty('--tab-x', `${slot * stackStep}px`);
        button.style.setProperty('--tab-y', `${(slot + 1) * -stackRise}px`);
        button.setAttribute('aria-controls', `family-card-${family.id}`);
        button.setAttribute('aria-label', `${targetIndex + 1}. ${label}`);
        button.classList.toggle('is-current', slot === 0);
      });
      [...dots.children].forEach((dot, index) => dot.setAttribute('aria-pressed', String(index === familyIndex)));
      position.textContent = `${String(familyIndex + 1).padStart(2, '0')} · ${String(familyCatalog.length).padStart(2, '0')}`;
      requestAnimationFrame(() => measureDeck());
      scheduleRotation();
    };
    measureDeck = () => {
      const cards = [...cardStack.children];
      cards.forEach(card => {
        card.style.setProperty('height', 'auto', 'important');
        card.querySelector('.family-deck-link')?.style.setProperty('height', 'auto', 'important');
      });
      const requiredHeights = cards.map(card => {
        const art = card.querySelector('.family-deck-art');
        const body = card.querySelector('.family-deck-body');
        const artHeight = art?.getBoundingClientRect().height || 0;
        if (!body) return artHeight + 4;
        const bodyTop = body.getBoundingClientRect().top;
        const contentBottom = Math.max(bodyTop, ...[...body.children].map(item => item.getBoundingClientRect().bottom));
        const bodyStyle = getComputedStyle(body);
        const bodyContentHeight = contentBottom - bodyTop + (parseFloat(bodyStyle.paddingBottom) || 0);
        return artHeight + bodyContentHeight + 4;
      });
      const cardWidth = cards[0]?.getBoundingClientRect().width || 0;
      const desktopFloor = matchMedia('(min-width: 1000px)').matches ? cardWidth / 1.9 : 0;
      const heights = requiredHeights.map(height => Math.ceil(Math.max(desktopFloor, height)));
      if (!heights.some(Boolean)) return;
      // The Mavi deck uses one shared card size at each viewport so the
      // stack remains a coherent set rather than a mix of panel dimensions.
      const sharedHeight = Math.max(...heights);
      cards.forEach((card, index) => {
        card.dataset.contentHeight = String(heights[index]);
        card.dataset.measuredHeight = String(sharedHeight);
        card.style.setProperty('--measured-card-height', `${sharedHeight}px`);
        card.style.setProperty('height', `${sharedHeight}px`, 'important');
        card.querySelector('.family-deck-link')?.style.setProperty('height', `${sharedHeight - 2}px`, 'important');
      });
      const activeHeight = sharedHeight;
      deck.style.setProperty('--family-card-height', `${activeHeight}px`);
      const stackRise = matchMedia('(max-width: 900px)').matches ? 8 : 12;
      const cardTop = parseFloat(getComputedStyle(deck).getPropertyValue('--family-card-top')) || 0;
      // Every family card has the same measured height. Keep the stack's
      // reserved space in sync with that shared panel size.
      cardStack.style.setProperty('height', `${Math.ceil(cardTop + sharedHeight)}px`, 'important');
      cards.forEach((card, index) => {
        const distance = (index - familyIndex + familyCatalog.length) % familyCatalog.length;
        const visibleHeight = sharedHeight + distance * stackRise;
        const concealedBottom = distance === 0 ? 0 : Math.max(0, sharedHeight - visibleHeight);
        card.style.setProperty('--inactive-clip-bottom', `${concealedBottom}px`);
      });
      [...tabs.children].forEach((tab, slot) => {
        const distance = slot + 1;
        tab.style.setProperty('--tab-height', `${Math.min(sharedHeight, activeHeight + distance * stackRise)}px`);
      });
    };
    const selectedIndex = familyCatalog.findIndex(family => family.id === selectedFamily);
    setFamily(selectedIndex >= 0 ? selectedIndex : 0);
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { setFamily(familyIndex); measureDeck(); }, 100);
    }, { passive: true });
    shell.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight') { event.preventDefault(); setFamily(familyIndex + 1); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); setFamily(familyIndex - 1); }
    });
    let startX = null;
    deck.addEventListener('touchstart', event => { startX = event.changedTouches[0]?.clientX ?? null; }, { passive: true });
    deck.addEventListener('touchend', event => {
      if (startX === null) return;
      const distance = event.changedTouches[0].clientX - startX;
      if (Math.abs(distance) > 45) setFamily(familyIndex + (distance < 0 ? 1 : -1));
      startX = null;
    }, { passive: true });
    target.replaceChildren(shell);
    deck.addEventListener('pointerenter', pauseRotation);
    deck.addEventListener('pointerleave', scheduleRotation);
    shell.addEventListener('focusin', pauseRotation);
    shell.addEventListener('focusout', event => {
      if (!shell.contains(event.relatedTarget)) scheduleRotation();
    });
    document.addEventListener('visibilitychange', scheduleRotation);
    reducedMotion.addEventListener?.('change', scheduleRotation);
    requestAnimationFrame(measureDeck);
    document.fonts?.ready.then(measureDeck);
    reveal([...target.querySelectorAll('.reveal')]);
  }

  function renderHomeNav() {
    const target = document.getElementById('homeNavDeck');
    if (!target) return;
    const entries = [
      { id:'profile', title:'nav.profile', kicker:'home.navProfileKicker', summary:'home.navProfileCopy', action:'home.navOpenProfile', cover:'nav-profile.webp', accent:'#64caff', secondary:'#54e5ce', href:'./profile/', count:'home.navProfileCount', groups:['home.navProfileGroup1','home.navProfileGroup2'] },
      { id:'projects', title:'nav.projects', kicker:'home.navProjectsKicker', summary:'home.navProjectsCopy', action:'home.navOpenProjects', cover:'nav-projects.webp', accent:'#a9ff70', secondary:'#55d8ff', href:'./projects/', count:'home.navProjectsCount', groups:['home.tree.security','home.tree.reverse','home.tree.iot'] },
      { id:'certifications', title:'home.navCertifications', kicker:'home.navCertificationsKicker', summary:'home.navCertificationsCopy', action:'home.navOpenCertifications', coverUrl:'./huntress-2026/assets/certificate.png', accent:'#c084fc', secondary:'#55d8ff', href:'./certifications/', count:'home.navCertificationsCount', groups:['home.navCertificationGroup1','home.navCertificationGroup2'] },
    ];
    const t = (key, fallback) => i18n()?.t(key) || fallback || key;
    const shell = document.createElement('div');
    shell.className = 'family-deck-shell home-nav-shell';
    shell.style.setProperty('--family-stack-fanout', matchMedia('(max-width:900px)').matches ? '32px' : '56px');
    const deck = document.createElement('div');
    deck.className = 'family-deck home-nav-family-deck';
    deck.setAttribute('aria-label', t('home.navAria','Accès rapide'));
    const cardStack = document.createElement('div');
    cardStack.className = 'family-deck-stack';
    entries.forEach((entry, index) => {
      const article = document.createElement('article');
      article.className = 'family-deck-card';
      article.id = `home-nav-card-${entry.id}`;
      article.dataset.nav = entry.id;
      article.style.setProperty('--family-accent', entry.accent);
      article.style.setProperty('--family-secondary', entry.secondary);
      const link = document.createElement('a');
      link.className = 'family-deck-link';
      link.href = entry.href;
      if (entry.external) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
      const title = t(entry.title, entry.id);
      link.setAttribute('aria-label', `${title} — ${t(entry.action)}`);
      const art = document.createElement('span');
      art.className = 'family-deck-art';
      const image = document.createElement('img');
      image.src = entry.coverUrl || `./assets/project-covers/${entry.cover}`;
      image.alt = '';
      image.width = entry.coverUrl ? 1690 : 1536; image.height = entry.coverUrl ? 956 : 1024;
      image.loading = 'lazy'; image.decoding = 'async';
      art.append(image);
      const body = document.createElement('span');
      body.className = 'family-deck-body';
      const eyebrow = document.createElement('span');
      eyebrow.className = 'family-deck-eyebrow';
      eyebrow.textContent = t(entry.kicker);
      const heading = document.createElement('strong');
      heading.className = 'family-deck-title';
      heading.textContent = title;
      const summary = document.createElement('span');
      summary.className = 'family-deck-topics';
      summary.textContent = t(entry.summary);
      const groups = document.createElement('span');
      groups.className = 'family-deck-groups';
      groups.setAttribute('aria-label', t('home.familyGroups','Domaines'));
      entry.groups.forEach(key => {
        const group = document.createElement('span');
        group.className = 'family-deck-group';
        group.textContent = t(key);
        groups.append(group);
      });
      const count = document.createElement('small');
      count.className = 'family-deck-count';
      count.textContent = entry.id === 'projects' && archive
        ? `${familyCatalog.length} ${t('home.navDomains','domaines')} · ${archive.projects.length} ${t('home.familyProjects','projets')}`
        : t(entry.count);
      const action = document.createElement('span');
      action.className = 'family-deck-action';
      const actionLabel = document.createElement('span');
      actionLabel.className = 'family-deck-action-label';
      actionLabel.textContent = t(entry.action);
      const arrow = document.createElement('b');
      arrow.setAttribute('aria-hidden','true'); arrow.textContent = '↗';
      action.append(actionLabel, arrow);
      body.append(eyebrow, heading, summary, groups, count, action);
      link.append(art, body);
      article.append(link);
      cardStack.append(article);
    });
    const tabs = document.createElement('div');
    tabs.className = 'family-deck-tabs';
    tabs.setAttribute('aria-label', t('home.familyChoose','Choisir une rubrique'));
    const tabButtons = entries.slice(1).map(entry => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'family-deck-tab';
      button.dataset.nav = entry.id;
      button.setAttribute('aria-controls', `home-nav-card-${entry.id}`);
      const span = document.createElement('span');
      span.textContent = t(entry.title,entry.id);
      button.append(span);
      tabs.append(button);
      return button;
    });
    deck.append(cardStack, tabs);
    const controls = document.createElement('div');
    controls.className = 'family-deck-controls';
    const position = document.createElement('span');
    position.className = 'family-deck-position';
    position.setAttribute('aria-live','polite');
    const dots = document.createElement('div');
    dots.className = 'family-deck-dots';
    const dotButtons = entries.map((entry,index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'family-deck-dot';
      button.setAttribute('aria-label', `${index+1}. ${t(entry.title,entry.id)}`);
      button.innerHTML = '<span aria-hidden="true"></span>';
      button.addEventListener('click', () => setNav(index));
      dots.append(button);
      return button;
    });
    const arrows = document.createElement('div');
    arrows.className = 'family-deck-arrows';
    const previous = document.createElement('button');
    previous.type='button'; previous.className='deck-arrow'; previous.textContent='←';
    previous.setAttribute('aria-label',t('home.familyPrevious','Rubrique précédente'));
    previous.addEventListener('click',()=>setNav(navIndex-1));
    const next = document.createElement('button');
    next.type='button'; next.className='deck-arrow'; next.textContent='→';
    next.setAttribute('aria-label',t('home.familyNext','Rubrique suivante'));
    next.addEventListener('click',()=>setNav(navIndex+1));
    arrows.append(previous,next);
    controls.append(position,dots,arrows);
    shell.append(deck,controls);
    let navIndex = 0;
    const rotationDelay = 5000;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let rotationTimer = null;
    const pauseRotation = () => {
      clearTimeout(rotationTimer);
      rotationTimer = null;
    };
    const scheduleRotation = () => {
      pauseRotation();
      if (reducedMotion.matches || document.visibilityState !== 'visible' || deck.matches(':hover') || shell.contains(document.activeElement)) return;
      rotationTimer = setTimeout(() => setNav(navIndex + 1), rotationDelay);
    };
    const setNav = requested => {
      navIndex = (requested + entries.length) % entries.length;
      const compact = matchMedia('(max-width:900px)').matches;
      const step = compact ? 16 : 28;
      const rise = compact ? 8 : 12;
      [...cardStack.children].forEach((card,index) => {
        const distance=(index-navIndex+entries.length)%entries.length;
        card.classList.toggle('is-active',distance===0);
        card.style.setProperty('--stack-order',String(distance));
        card.style.setProperty('--stack-x',`${distance*step}px`);
        card.style.setProperty('--stack-y',`${distance*-rise}px`);
        card.setAttribute('aria-hidden',String(distance!==0));
        card.inert=distance!==0;
        const link=card.querySelector('a'); if(link) link.tabIndex=distance===0?0:-1;
      });
      tabButtons.forEach((button,slot)=>{
        const targetIndex=(navIndex+slot+1)%entries.length;
        const entry=entries[targetIndex];
        button.style.setProperty('--family-tab-accent',entry.accent);
        button.style.setProperty('--tab-x',`${slot*step}px`);
        button.style.setProperty('--tab-y',`${(slot+1)*-rise}px`);
        button.style.setProperty('--tab-height',getComputedStyle(deck).getPropertyValue('--family-card-height').trim() || '520px');
        const label = t(entry.title,entry.id);
        button.querySelector('span').textContent = label;
        button.setAttribute('aria-controls',`home-nav-card-${entry.id}`);
        button.setAttribute('aria-label',`${targetIndex+1}. ${label}`);
        button.classList.toggle('is-current',slot===0);
      });
      dotButtons.forEach((dot,index)=>dot.setAttribute('aria-pressed',String(index===navIndex)));
      position.textContent=`0${navIndex+1} · 0${entries.length}`;
      scheduleRotation();
    };
    deck.addEventListener('pointerenter', pauseRotation);
    deck.addEventListener('pointerleave', scheduleRotation);
    shell.addEventListener('focusin', pauseRotation);
    shell.addEventListener('focusout', event => {
      if (!shell.contains(event.relatedTarget)) scheduleRotation();
    });
    document.addEventListener('visibilitychange', scheduleRotation);
    reducedMotion.addEventListener?.('change', scheduleRotation);
    tabButtons.forEach(button=>button.addEventListener('click',()=>setNav(entries.findIndex(entry=>entry.id===button.dataset.nav))));
    shell.addEventListener('keydown',event=>{
      if(event.key==='ArrowRight'){event.preventDefault();setNav(navIndex+1)}
      if(event.key==='ArrowLeft'){event.preventDefault();setNav(navIndex-1)}
    });
    let startX=null;
    deck.addEventListener('touchstart',event=>{startX=event.changedTouches[0]?.clientX??null},{passive:true});
    deck.addEventListener('touchend',event=>{if(startX===null)return;const distance=event.changedTouches[0].clientX-startX;if(Math.abs(distance)>45)setNav(navIndex+(distance<0?1:-1));startX=null},{passive:true});
    target.replaceChildren(shell);
    setNav(0);
    let resizeTimer;
    window.addEventListener('resize',()=>{
      clearTimeout(resizeTimer);
      resizeTimer=setTimeout(()=>{
        shell.style.setProperty('--family-stack-fanout',matchMedia('(max-width:900px)').matches?'32px':'56px');
        setNav(navIndex);
      },100);
    },{passive:true});
  }

  function renderHomeDomains(data) {
    const target = document.getElementById('homeDomainGrid');
    if (!target || !Array.isArray(data.domains)) return;
    const t = (key, fallback) => i18n()?.t(key) || fallback || key;
    const fragment = document.createDocumentFragment();
    data.domains.forEach((domain, index) => {
      const entry = document.createElement('a');
      entry.className = 'domain-entry-card';
      entry.style.setProperty('--domain-accent', domain.accent);
      entry.href = `./projects/?domain=${encodeURIComponent(domain.id)}&view=tree`;
      const art = document.createElement('span');
      art.className = 'domain-entry-art';
      const image = document.createElement('img');
       image.src = `./assets/mavi/domains/${domain.cover}`;
      image.alt = '';
      image.width = 960; image.height = 640;
      image.loading = 'lazy'; image.decoding = 'async';
      art.append(image);
      const body = document.createElement('span');
      body.className = 'domain-entry-body';
      const kicker = document.createElement('span');
      kicker.className = 'domain-entry-kicker';
      kicker.textContent = `${String(index + 1).padStart(2,'0')} · ${t('tree.domainKicker','DOMAINE')}`;
      const title = document.createElement('strong');
      title.textContent = t(`tree.domain.${domain.id}`, domain.title);
      const summary = document.createElement('span');
      summary.className = 'domain-entry-summary';
      summary.textContent = t(`tree.domainSummary.${domain.id}`, domain.summary);
      const familyCount = domain.familyIds.length;
      const projectCount = data.projects.filter(project => (project.familyIds || []).some(familyId => domain.familyIds.includes(familyId))).length;
      const footer = document.createElement('span');
      footer.className = 'domain-entry-footer';
      const familyUnit=t(familyCount===1?'home.navDomainSingular':'home.navDomains',familyCount===1?'famille':'familles');
      const projectUnit=t(projectCount===1?'home.familyProject':'home.familyProjects',projectCount===1?'projet':'projets');
      footer.innerHTML = `<span>${familyCount} ${familyUnit} · ${projectCount} ${projectUnit}</span><b aria-hidden="true">↗</b>`;
      body.append(kicker,title,summary,footer);
      entry.append(art,body);
      fragment.append(entry);
    });
    target.replaceChildren(fragment);
  }

  function renderFeatured(data) {
    const grid = document.getElementById('featuredProjects');
    if (!grid) return;
    const chosen = data.projects.filter(project => project.status === 'verified' && project.featured)
      .sort((a, b) => (a.spotlightRank || 99) - (b.spotlightRank || 99)).slice(0, 10);
    featuredIndex = Math.min(featuredIndex, Math.max(0, chosen.length - 1));
    const fragment = document.createDocumentFragment();
    chosen.forEach((project, index) => {
      const localized = i18n()?.project(project) || project;
      const topic = labelTopic(project.topic);
      const article = document.createElement('article');
      article.className = 'featured-project';
      const familyId = project.familyIds?.[0] || project.family;
      const family = familyCatalog.find(entry => entry.id === familyId);
      article.dataset.theme = familyId || 'default';
      article.dataset.family = familyId || 'default';
      article.style.setProperty('--card-accent', family?.accent || '#a9ff70');
      const link = document.createElement('a');
      link.className = 'featured-project-link';
      link.href = `./projects/${encodeURIComponent(project.slug)}/`;
      link.setAttribute('aria-label', (i18n()?.t('card.read') || 'Open the {title} project').replace('{title}', localized.title));
      const art = document.createElement('div');
      art.className = 'featured-project-art';
      const image = document.createElement('img');
      image.src = `./assets/project-covers/${project.cover || 'reverse-engineering.webp'}`;
      image.alt = '';
      image.width = 1536;
      image.height = 1024;
      image.loading = index < 3 ? 'eager' : 'lazy';
      image.decoding = 'async';
      const rank = document.createElement('span');
      rank.className = 'featured-project-rank';
      rank.textContent = `0${index + 1}`;
      art.append(image, rank);
      const details = document.createElement('div');
      details.className = 'featured-project-content';
      const eyebrow = document.createElement('div');
      eyebrow.className = 'featured-project-eyebrow';
      const topicTag = document.createElement('span');
      topicTag.textContent = topic;
      const state = document.createElement('span');
      state.textContent = localized.state;
      eyebrow.append(topicTag, state);
      const title = document.createElement('h3');
      title.textContent = localized.title;
      const summary = document.createElement('p');
      summary.textContent = localized.summary;
      const footer = document.createElement('div');
      footer.className = 'featured-project-bottom';
      const more = document.createElement('span');
      more.textContent = i18n()?.t('home.caseStudy') || 'Voir la fiche';
      const arrow = document.createElement('b');
      arrow.textContent = '↗';
      arrow.setAttribute('aria-hidden', 'true');
      footer.append(more, arrow);
      details.append(eyebrow, title, summary, footer);
      link.append(art, details);
      article.append(link);
      fragment.append(article);
    });
    const shell = document.createElement('div');
    shell.className = 'featured-deck-shell';
    const deck = document.createElement('div');
    deck.className = 'featured-deck';
    deck.setAttribute('aria-label', i18n()?.t('home.carouselLabel') || 'Projets phares');
    const tabs = document.createElement('div');
    tabs.className = 'featured-deck-tabs';
    tabs.setAttribute('aria-label', i18n()?.t('home.carouselChoose') || 'Choisir un projet');
    const tabButtons = Array.from({ length: Math.min(4, Math.max(0, chosen.length - 1)) }, (_, slotIndex) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'featured-deck-tab';
      button.dataset.slot = String(slotIndex + 1);
      button.style.setProperty('--tab-order', String(slotIndex + 1));
      button.addEventListener('click', () => setFeatured(Number(button.dataset.index)));
      tabs.append(button);
      return button;
    });
    const projectStack = document.createElement('div');
    projectStack.className = 'featured-project-grid';
    projectStack.append(fragment);
    deck.append(projectStack, tabs);
    const controls = document.createElement('div');
    controls.className = 'featured-deck-controls';
    const position = document.createElement('span');
    position.className = 'featured-deck-position';
    position.setAttribute('aria-live', 'polite');
    position.setAttribute('aria-atomic', 'true');
    const dots = document.createElement('div');
    dots.className = 'featured-deck-dots';
    chosen.forEach((project, index) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'featured-deck-dot';
      dot.setAttribute('aria-label', `${index + 1}. ${i18n()?.project(project)?.title || project.title}`);
      const mark = document.createElement('span');
      mark.setAttribute('aria-hidden', 'true');
      dot.append(mark);
      dot.addEventListener('click', () => setFeatured(index));
      dots.append(dot);
    });
    const arrows = document.createElement('div');
    arrows.className = 'featured-deck-arrows';
    const previous = document.createElement('button');
    previous.type = 'button'; previous.className = 'deck-arrow'; previous.textContent = '←';
    previous.setAttribute('aria-label', i18n()?.t('home.carouselPrevious') || 'Projet précédent');
    previous.addEventListener('click', () => setFeatured(featuredIndex - 1));
    const next = document.createElement('button');
    next.type = 'button'; next.className = 'deck-arrow'; next.textContent = '→';
    next.setAttribute('aria-label', i18n()?.t('home.carouselNext') || 'Projet suivant');
    next.addEventListener('click', () => setFeatured(featuredIndex + 1));
    arrows.append(previous, next);
    controls.append(position, dots, arrows);
    shell.append(deck, controls);
    grid.className = 'featured-deck-shell';
    grid.replaceChildren(deck, controls);
    shell.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight') { event.preventDefault(); setFeatured(featuredIndex + 1); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); setFeatured(featuredIndex - 1); }
    });
    let startX = null;
    deck.addEventListener('touchstart', event => { startX = event.changedTouches[0]?.clientX ?? null; }, { passive: true });
    deck.addEventListener('touchend', event => {
      if (startX === null) return;
      const distance = event.changedTouches[0].clientX - startX;
      if (Math.abs(distance) > 45) setFeatured(featuredIndex + (distance < 0 ? 1 : -1));
      startX = null;
    }, { passive: true });
    const setFeatured = (requested) => {
      if (!chosen.length) return;
      featuredIndex = (requested + chosen.length) % chosen.length;
      const cards = [...projectStack.children];
      cards.forEach((card, index) => {
        const distance = (index - featuredIndex + chosen.length) % chosen.length;
        const active = distance === 0;
        card.hidden = distance > 4;
        card.classList.toggle('is-active', active);
        card.style.setProperty('--stack-order', String(distance));
        card.setAttribute('aria-hidden', String(!active));
        const link = card.querySelector('a');
        if (link) link.tabIndex = active ? 0 : -1;
      });
      tabButtons.forEach((button, index) => {
        const slot = Number(button.dataset.slot);
        const targetIndex = (featuredIndex + slot) % chosen.length;
        const localized = i18n()?.project(chosen[targetIndex]) || chosen[targetIndex];
        const targetFamilyId = chosen[targetIndex].familyIds?.[0] || chosen[targetIndex].family;
        const targetFamily = familyCatalog.find(entry => entry.id === targetFamilyId);
        button.dataset.index = String(targetIndex);
        button.dataset.family = targetFamilyId || 'default';
        button.style.setProperty('--tab-accent', targetFamily?.accent || '#a9ff70');
        button.textContent = localized.title;
        button.setAttribute('aria-label', `${targetIndex + 1}. ${localized.title}`);
        button.hidden = false;
        button.classList.toggle('is-current', slot === 1);
      });
      [...dots.children].forEach((dot, index) => {
        dot.setAttribute('aria-pressed', String(index === featuredIndex));
      });
      position.textContent = `${String(featuredIndex + 1).padStart(2, '0')} · ${String(chosen.length).padStart(2, '0')}`;
    };
    setFeatured(featuredIndex);
    if (chosen.length !== 10) grid.dataset.selection = 'incomplete';
    else delete grid.dataset.selection;
  }

  async function loadArchive() {
    try {
       const response = await fetch('./mavi-projects.json', { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (!Array.isArray(data.projects)) throw new Error('Invalid project archive');
      archive = data;
      const publishedFamilies = new Map((data.families || []).map(family => [family.id, family]));
      familyCatalog = families.map(fallback => {
        const published = publishedFamilies.get(fallback.id);
        return { ...fallback, accent: published?.accent || fallback.accent, secondary: published?.secondary || fallback.secondary };
      });
      renderFeatured(data);
      renderFamilies(data);
      renderHomeNav();
      renderHomeDomains(data);
    } catch (error) {
      console.error('Mavi archive rendering failed', error);
      const grid = document.getElementById('featuredProjects');
      if (grid) grid.textContent = i18n()?.t('home.projectFallback') || 'The project archive could not be loaded.';
      const tree = document.getElementById('homeDomains');
      if (tree) tree.textContent = i18n()?.t('home.projectFallback') || 'The project archive could not be loaded.';
    }
  }

  document.documentElement.lang = i18n()?.language || 'fr';
  setupWelcomeMatrix();
  document.title = i18n()?.t('home.pageTitle') || document.title;
  document.documentElement.classList.add('js-motion');
  reveal([...document.querySelectorAll('.reveal')]);
  renderHomeNav();
  loadArchive();
  document.addEventListener('mavi-site-language-change', () => {
    if (!archive) return;
    renderFeatured(archive);
    renderFamilies(archive);
    renderHomeNav();
    renderHomeDomains(archive);
    document.title = i18n()?.t('home.pageTitle') || document.title;
  });
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
  if (document.getElementById('preIntro')) window.MaviPrelude?.run(() => window.MaviDashboardIntro?.run());
})();
