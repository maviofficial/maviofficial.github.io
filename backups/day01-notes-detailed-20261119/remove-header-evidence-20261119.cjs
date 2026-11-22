const fs=require('fs'),path=require('path');
const roots=['website/huntress-2026/writeups','WRITEUP/day_01'];
const files=[];
function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())walk(p);else if(/\.html$|locales\.json$/.test(e.name))files.push(p);}}
for(const r of roots)walk(r);
for(const p of files){let s=fs.readFileSync(p,'utf8');s=s.replaceAll(' · preuves issues des artefacts, POC et notes CherryTree','').replaceAll(' · evidence from artifacts, POC and CherryTree notes','');fs.writeFileSync(p,s);}
console.log(`headers cleaned: ${files.length} files`);
