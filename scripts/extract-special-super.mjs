import fs from 'fs';

const data = JSON.parse(fs.readFileSync(new URL('./sf6-zh-names-out.json', import.meta.url), 'utf8'));
const out = { _meta: data._meta, characters: {} };

for (const [id, char] of Object.entries(data.characters)) {
  const moves = {};
  for (const [key, val] of Object.entries(char.moves)) {
    if (!key.startsWith('skill_name_')) continue;
    const n = parseInt(key.split('_').pop(), 10);
    if (n < 501 || n >= 700) continue;
    moves[key] = val.nameZh;
    if (val.nameEn) moves[val.nameEn] = val.nameZh;
  }
  out.characters[id] = { nameZh: char.nameZh, nameEn: char.nameEn, moves };
}

let matchedSpecial = 0, totalSpecial = 0, matchedSuper = 0, totalSuper = 0;
for (const char of Object.values(data.characters)) {
  for (const [k, v] of Object.entries(char.moves)) {
    if (!k.startsWith('skill_name_')) continue;
    const n = parseInt(k.split('_').pop(), 10);
    if (n >= 501 && n < 600) { totalSpecial++; if (v.nameZh) matchedSpecial++; }
    if (n >= 601 && n < 700) { totalSuper++; if (v.nameZh) matchedSuper++; }
  }
}

out._meta.stats = {
  specialMatched: `${matchedSpecial}/${totalSpecial}`,
  superMatched: `${matchedSuper}/${totalSuper}`,
};

const outPath = new URL('./sf6-special-super-zh.json', import.meta.url);
fs.writeFileSync(outPath, JSON.stringify(out, null, 2), 'utf8');
console.log(JSON.stringify(out._meta.stats));
console.log('Wrote', outPath.pathname);
