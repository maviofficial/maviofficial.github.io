(function (root) {
  'use strict';
  // Original DAY01 glyphs and five-row solid-block rendering.
  const GLYPHS = {
    A:['.##.','#..#','####','#..#','#..#'],B:['###.','#..#','###.','#..#','###.'],C:['.###','#...','#...','#...','.###'],D:['###.','#..#','#..#','#..#','###.'],E:['####','#...','###.','#...','####'],F:['####','#...','###.','#...','#...'],G:['.###','#...','#.##','#..#','.###'],H:['#..#','#..#','####','#..#','#..#'],I:['####','.##.','.##.','.##.','####'],J:['..##','...#','...#','#..#','.##.'],K:['#..#','#.#.','##..','#.#.','#..#'],L:['#...','#...','#...','#...','####'],M:['#..#','####','#.##','#..#','#..#'],N:['#..#','##.#','#.##','#..#','#..#'],O:['.##.','#..#','#..#','#..#','.##.'],P:['###.','#..#','###.','#...','#...'],Q:['.##.','#..#','#..#','#.##','.###'],R:['###.','#..#','###.','#.#.','#..#'],S:['.###','#...','.##.','...#','###.'],T:['####','.##.','.##.','.##.','.##.'],U:['#..#','#..#','#..#','#..#','.##.'],V:['#..#','#..#','#..#','.##.','.##.'],W:['#..#','#..#','#.##','####','#..#'],X:['#..#','.##.','.##.','.##.','#..#'],Y:['#..#','.##.','.##.','.##.','.##.'],Z:['####','...#','..#.','.#..','####']
  };
  function asciiBanner(title) {
    const lines=Array.from({length:5},()=>[]);
    for(const char of String(title).toUpperCase()){
      const glyph=GLYPHS[char];
      if(!glyph){for(const line of lines)line.push('   ');continue;}
      glyph.forEach((row,index)=>lines[index].push(row.replaceAll('.',' ').replaceAll('#','█')));
    }
    return lines.map(line=>line.join(' ').replace(/\s+$/,'')).join('\n');
  }
  function escapeHtml(value){return String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');}
  function bannerMarkup(title,label){return '<pre class="banniere ascii-compact" aria-label="'+escapeHtml(label==null?title:label)+'">'+asciiBanner(title)+'</pre>';}
  root.MaviAsciiBanner=Object.freeze({asciiBanner,bannerMarkup});
})(typeof window!=='undefined'?window:globalThis);
