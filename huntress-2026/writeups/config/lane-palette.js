(function (root) {
  'use strict';
  const lanes = {
    'binary-reverse-engineering': { hex: '#00ff41', rgb: '0,255,65', order: 5, icon: '⚙️', label: { fr: 'Rétro-ingénierie', en: 'Reverse engineering', pt: 'Engenharia reversa' } },
    warmups: { hex: '#ffb000', rgb: '255,176,0', order: 1, icon: '👶', label: { fr: 'Échauffements', en: 'Warmups', pt: 'Aquecimentos' } },
    'metadata-forensics': { hex: '#2f8cff', rgb: '47,140,255', order: 2, icon: '🔎', label: { fr: 'Forensique des métadonnées', en: 'Metadata forensics', pt: 'Forense de metadados' } },
    'script-analysis': { hex: '#ff3b30', rgb: '255,59,48', order: 3, icon: '📜', label: { fr: 'Analyse de scripts', en: 'Script analysis', pt: 'Análise de scripts' } },
    'mobile-android': { hex: '#00d9a6', rgb: '0,217,166', order: 4, icon: '📱', label: { fr: 'Android', en: 'Android', pt: 'Android' } },
    'web-exploitation': { hex: '#8066ff', rgb: '128,102,255', order: 6, icon: '🌐', label: { fr: 'Exploitation web', en: 'Web exploitation', pt: 'Exploração web' } },
    welcome: { hex: '#d8ff00', rgb: '216,255,0', order: 0, icon: '🤖', label: { fr: 'Orientation', en: 'Orientation', pt: 'Orientação' } }
  };
  const order = Object.keys(lanes).sort((a,b) => lanes[a].order - lanes[b].order);
  const fallback = lanes['binary-reverse-engineering'];
  root.MaviLanePalette = Object.freeze({
    lanes: Object.freeze(lanes),
    order: Object.freeze(order),
    get: id => lanes[id] || fallback,
    label: (id,locale) => lanes[id]?.label?.[locale] || lanes[id]?.label?.fr || id || '—'
  });
})(typeof window !== 'undefined' ? window : globalThis);
