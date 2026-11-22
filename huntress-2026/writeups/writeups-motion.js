(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const layers = [
    { canvas: document.getElementById('writeupsMatrix'), gap: 27, opacity: 0.24, speed: 1.1, trail: true },
    { canvas: document.getElementById('writeupsMatrixFront'), gap: 49, opacity: 0.26, speed: 0.85, trail: false }
  ].filter(layer => layer.canvas);
  const alphabet = '01アイウエオカキクケコサシスセソタチツテト';
  let raf = 0;
  let lastFrame = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    for (const layer of layers) {
      const { canvas, gap } = layer;
      const ctx = canvas.getContext('2d', { alpha: true });
      canvas.width = Math.round(innerWidth * dpr);
      canvas.height = Math.round(innerHeight * dpr);
      canvas.style.width = `${innerWidth}px`;
      canvas.style.height = `${innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      layer.ctx = ctx;
      layer.drops = Array.from({ length: Math.ceil(innerWidth / gap) }, () => Math.random() * (innerHeight / gap));
    }
    lastFrame = 0;
    schedule();
  }

  function draw(now) {
    raf = 0;
    if (document.hidden || reduced.matches) return;
    if (now - lastFrame >= 82) {
      lastFrame = now;
      for (const layer of layers) {
        const { ctx, canvas, gap, opacity, speed, trail, drops } = layer;
        if (trail) {
          ctx.fillStyle = 'rgba(3,8,4,.12)';
          ctx.fillRect(0, 0, innerWidth, innerHeight);
        } else ctx.clearRect(0, 0, innerWidth, innerHeight);
        ctx.font = '12px monospace';
        ctx.fillStyle = '#94ef57';
        ctx.globalAlpha = opacity;
        for (let i = 0; i < drops.length; i++) {
          const y = drops[i] * gap;
          if (!trail && y > innerHeight + 220) {
            drops[i] = Math.random() * -innerHeight / gap;
            continue;
          }
          ctx.fillText(alphabet[Math.floor(Math.random() * alphabet.length)], i * gap, y);
          if (y > innerHeight && Math.random() > (trail ? 0.976 : 0.985)) drops[i] = 0;
          drops[i] += speed;
        }
        ctx.globalAlpha = 1;
      }
    }
    schedule();
  }

  function schedule() {
    if (!reduced.matches && !document.hidden && !raf) raf = requestAnimationFrame(draw);
  }

  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : schedule());
  reduced.addEventListener?.('change', () => {
    if (reduced.matches) {
      stop();
      for (const { ctx, canvas } of layers) ctx?.clearRect(0, 0, canvas.width, canvas.height);
    } else resize();
  });
  resize();
})();
