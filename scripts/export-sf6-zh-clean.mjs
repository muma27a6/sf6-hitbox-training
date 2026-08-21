import fs from 'fs';

const raw = JSON.parse(fs.readFileSync(new URL('./sf6-zh-names-out.json', import.meta.url), 'utf8'));

// Official Capcom Asia character names (from zh-hans profile bios)
const OFFICIAL_NAMES = {
  'e-honda': '本田',
};

const CAPCOM_SLUG = raw._meta.slugMap;

const output = {
  _meta: {
    ...raw._meta,
    notes: [
      'Capcom streetfighter.com zh-hans movelist pages embed ALL character move data in __NEXT_DATA__.props.pageProps.__namespaces',
      'Fetch any page with browser UA: https://www.streetfighter.com/6/zh-hans/character/ryu/movelist',
      'Capcom website does NOT localize move names for zh-hans (English/romaji). ja-jp has official kanji in same JSON.',
      'Chinese move names below from in-game zh-Hans localization via spmoves.com, cross-mapped to Capcom skill IDs by list order.',
      'Follow-up / variant moves may have ordering mismatches for complex characters (Luke, A.K.I., C.Viper, E.Honda).',
    ],
  },
  characters: {},
};

for (const [id, char] of Object.entries(raw.characters)) {
  const moves = {};
  for (const [key, val] of Object.entries(char.moves)) {
    if (!key.startsWith('skill_name_')) continue;
    const num = parseInt(key.split('_').pop(), 10);
    if (num < 501 || num >= 700) continue;
    if (!val.nameZh) continue;
    moves[val.nameEn] = val.nameZh;
    moves[key] = val.nameZh;
  }
  output.characters[id] = {
    nameZh: OFFICIAL_NAMES[id] || char.nameZh,
    nameEn: char.nameEn,
    capcomSlug: CAPCOM_SLUG[id]?.capcom,
    moves,
  };
}

fs.writeFileSync(new URL('./sf6-zh-names-clean.json', import.meta.url), JSON.stringify(output, null, 2), 'utf8');
console.log('Wrote sf6-zh-names-clean.json');
console.log('Characters:', Object.keys(output.characters).length);
