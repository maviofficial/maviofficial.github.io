(function (root) {
  'use strict';

  // Shared ASCII generator. The glyphs and 5-row layout are the DAY01 reference.
  const GLYPHS = {
    A: ['.##.', '#..#', '####', '#..#', '#..#'],
    B: ['###.', '#..#', '###.', '#..#', '###.'],
    C: ['.###', '#...', '#...', '#...', '.###'],
    D: ['###.', '#..#', '#..#', '#..#', '###.'],
    E: ['####', '#...', '###.', '#...', '####'],
    F: ['####', '#...', '###.', '#...', '#...'],
    G: ['.###', '#...', '#.##', '#..#', '.###'],
    H: ['#..#', '#..#', '####', '#..#', '#..#'],
    I: ['####', '.##.', '.##.', '.##.', '####'],
    J: ['..##', '...#', '...#', '#..#', '.##.'],
    K: ['#..#', '#.#.', '##..', '#.#.', '#..#'],
    L: ['#...', '#...', '#...', '#...', '####'],
    M: ['#..#', '####', '#.##', '#..#', '#..#'],
    N: ['#..#', '##.#', '#.##', '#..#', '#..#'],
    O: ['.##.', '#..#', '#..#', '#..#', '.##.'],
    P: ['###.', '#..#', '###.', '#...', '#...'],
    Q: ['.##.', '#..#', '#..#', '#.##', '.###'],
    R: ['###.', '#..#', '###.', '#.#.', '#..#'],
    S: ['.###', '#...', '.##.', '...#', '###.'],
    T: ['####', '.##.', '.##.', '.##.', '.##.'],
    U: ['#..#', '#..#', '#..#', '#..#', '.##.'],
    V: ['#..#', '#..#', '#..#', '.##.', '.##.'],
    W: ['#..#', '#..#', '#.##', '####', '#..#'],
    X: ['#..#', '.##.', '.##.', '.##.', '#..#'],
    Y: ['#..#', '.##.', '.##.', '.##.', '.##.'],
    Z: ['####', '...#', '..#.', '.#..', '####']
  };

  const DAY_WORDS = {
    2: 'TWO', 3: 'THREE', 4: 'FOUR', 5: 'FIVE',
    6: 'SIX', 7: 'SEVEN', 8: 'EIGHT', 9: 'NINE', 10: 'TEN'
  };

  function asciiBanner(title) {
    const lines = Array.from({ length: 5 }, () => []);
    for (const char of String(title).toUpperCase()) {
      const glyph = GLYPHS[char];
      if (!glyph) {
        for (const line of lines) line.push('   ');
        continue;
      }
      glyph.forEach((row, index) => {
        lines[index].push(row.replaceAll('.', ' ').replaceAll('#', '█'));
      });
    }
    return lines.map(line => line.join(' ').replace(/\s+$/, '')).join('\n');
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function bannerMarkup(title, label) {
    const accessibleLabel = label == null ? title : label;
    return '<pre class="banniere ascii-compact" aria-label="' +
      escapeHtml(accessibleLabel) + '">' + asciiBanner(title) + '</pre>';
  }

  function dayBannerMarkup(day) {
    const word = DAY_WORDS[Number(day)];
    if (!word) return '';
    return bannerMarkup('DAY ' + word, 'DAY ' + String(day).padStart(2, '0'));
  }

  root.MaviAsciiBanner = Object.freeze({
    asciiBanner,
    bannerMarkup,
    dayBannerMarkup
  });
})(typeof window !== 'undefined' ? window : globalThis);
