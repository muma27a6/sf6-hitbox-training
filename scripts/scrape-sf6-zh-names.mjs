/**
 * Build SF6 zh-Hans move name dataset from Capcom __NEXT_DATA__ + spmoves Chinese list
 */
import fs from 'fs';

const UA = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' };

const CHARACTERS = [
  { id: 'ryu', movelist: 'ryu', spmovesId: 'ryu', nameZh: '隆', nameEn: 'Ryu' },
  { id: 'luke', movelist: 'luke', spmovesId: 'luke', nameZh: '卢克', nameEn: 'Luke' },
  { id: 'jamie', movelist: 'jamie', spmovesId: 'jamie', nameZh: '杰米', nameEn: 'Jamie' },
  { id: 'chun-li', movelist: 'chunli', spmovesId: 'chunli', nameZh: '春丽', nameEn: 'Chun-Li' },
  { id: 'guile', movelist: 'guile', spmovesId: 'guile', nameZh: '古烈', nameEn: 'Guile' },
  { id: 'kimberly', movelist: 'kimberly', spmovesId: 'kimberly', nameZh: '金柏莉', nameEn: 'Kimberly' },
  { id: 'juri', movelist: 'juri', spmovesId: 'juri', nameZh: '韩蛛俐', nameEn: 'Juri' },
  { id: 'ken', movelist: 'ken', spmovesId: 'ken', nameZh: '肯', nameEn: 'Ken' },
  { id: 'blanka', movelist: 'blanka', spmovesId: 'blanka', nameZh: '布兰卡', nameEn: 'Blanka' },
  { id: 'dhalsim', movelist: 'dhalsim', spmovesId: 'dhalsim', nameZh: '达尔西姆', nameEn: 'Dhalsim' },
  { id: 'e-honda', movelist: 'ehonda', spmovesId: 'ehonda', nameZh: '桑原宽', nameEn: 'E. Honda' },
  { id: 'dee-jay', movelist: 'deejay', spmovesId: 'deejay', nameZh: '迪杰', nameEn: 'Dee Jay' },
  { id: 'manon', movelist: 'manon', spmovesId: 'manon', nameZh: '曼侬', nameEn: 'Manon' },
  { id: 'marisa', movelist: 'marisa', spmovesId: 'marisa', nameZh: '玛丽莎', nameEn: 'Marisa' },
  { id: 'jp', movelist: 'jp', spmovesId: 'jp', nameZh: 'JP', nameEn: 'JP' },
  { id: 'zangief', movelist: 'zangief', spmovesId: 'zangief', nameZh: '桑吉尔夫', nameEn: 'Zangief' },
  { id: 'lily', movelist: 'lily', spmovesId: 'lily', nameZh: '莉莉', nameEn: 'Lily' },
  { id: 'cammy', movelist: 'cammy', spmovesId: 'cammy', nameZh: '嘉米', nameEn: 'Cammy' },
  { id: 'rashid', movelist: 'rashid', spmovesId: 'rashid', nameZh: '拉希德', nameEn: 'Rashid' },
  { id: 'aki', movelist: 'aki', spmovesId: 'aki', nameZh: '阿鬼', nameEn: 'A.K.I.' },
  { id: 'ed', movelist: 'ed', spmovesId: 'ed', nameZh: '爱德', nameEn: 'Ed' },
  { id: 'akuma', movelist: 'gouki_akuma', spmovesId: 'gouki', nameZh: '豪鬼', nameEn: 'Akuma' },
  { id: 'm-bison', movelist: 'vega_mbison', spmovesId: 'vega', nameZh: '维加', nameEn: 'M. Bison' },
  { id: 'terry', movelist: 'terry', spmovesId: 'terry', nameZh: '特瑞', nameEn: 'Terry' },
  { id: 'mai', movelist: 'mai', spmovesId: 'mai', nameZh: '不知火舞', nameEn: 'Mai' },
  { id: 'elena', movelist: 'elena', spmovesId: 'elena', nameZh: '艾琳娜', nameEn: 'Elena' },
  { id: 'sagat', movelist: 'sagat', spmovesId: 'sagat', nameZh: '沙加特', nameEn: 'Sagat' },
  { id: 'c-viper', movelist: 'cviper', spmovesId: 'cviper', nameZh: '深红毒蛇', nameEn: 'C. Viper' },
  { id: 'alex', movelist: 'alex', spmovesId: 'alex', nameZh: '阿里克斯', nameEn: 'Alex' },
];

async function fetchNamespaces(lang) {
  const r = await fetch(`https://www.streetfighter.com/6/${lang}/character/ryu/movelist`, { headers: UA });
  const html = await r.text();
  const idx = html.indexOf('__NEXT_DATA__');
  const start = html.indexOf('{', idx);
  const end = html.indexOf('</script>', start);
  return JSON.parse(html.slice(start, end)).props.pageProps.__namespaces;
}

function getCapcomMoves(ns, key) {
  const ml = ns[`character/movelist/${key}`] || {};
  const out = [];
  for (const [k, v] of Object.entries(ml)) {
    if (!k.startsWith('[t]skill_name_')) continue;
    if (typeof v !== 'string' || v.startsWith('[t]')) continue;
    const id = k.replace('[t]', '');
    const num = parseInt(id.split('_').pop(), 10);
    out.push({ id, num, name: v });
  }
  out.sort((a, b) => a.num - b.num);
  return out;
}

function stripHtml(s) {
  return s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
}

function cleanMoveName(name) {
  return name
    .replace(/^OD\s+/, '')
    .replace(/^CA\s+/, '')
    .replace(/^Lv\.\d+\s+/, '')
    .trim();
}

function parseSpmovesHtml(html) {
  const byId = {};
  const divRe = /<div id="([^"]+)">([\s\S]*?)(?=<div id="|$)/g;
  let m;
  while ((m = divRe.exec(html)) !== null) {
    const [, spId, block] = m;
    const char = CHARACTERS.find((c) => c.spmovesId === spId);
    if (!char) continue;

    const categories = { throw: [], unique: [], special: [], super: [], common: [] };
    let current = null;
    const rowRe = /<tr[^>]*class="(throw|unique|special|super|common)"[^>]*>[\s\S]*?<\/tr>|<tr>\s*<td>([\s\S]*?)<\/td>/g;
    let row;
    while ((row = rowRe.exec(block)) !== null) {
      if (row[1]) {
        current = row[1];
        continue;
      }
      if (!current || !row[2]) continue;
      const raw = stripHtml(row[2]);
      if (!raw || raw.startsWith('┗') || raw.startsWith('┣')) continue;
      const name = cleanMoveName(raw);
      if (name.includes('↓') || name.includes('↘')) continue;
      categories[current].push(name);
    }
    byId[char.id] = categories;
  }
  return byId;
}

function zipByOrder(enList, zhList) {
  const map = {};
  for (let i = 0; i < enList.length; i++) {
    if (zhList[i]) {
      map[enList[i].name] = zhList[i];
      map[enList[i].id] = zhList[i];
    }
  }
  return map;
}

async function main() {
  const enNs = await fetchNamespaces('en-us');
  const jaNs = await fetchNamespaces('ja-jp');
  const spHtml = await fetch('https://www.spmoves.com/sp1/street_fighter_6/sf6_chs.html', { headers: UA }).then((r) => r.text());
  const spmoves = parseSpmovesHtml(spHtml);

  const output = {
    _meta: {
      sources: {
        capcomMovelistUrl: 'https://www.streetfighter.com/6/zh-hans/character/{slug}/movelist',
        capcomMachineReadable: '__NEXT_DATA__.props.pageProps.__namespaces on any movelist page (all 29+ chars embedded)',
        capcomZhHansMoveNames: 'NOT localized on website — English/romaji only; use ja-jp kanji or in-game zh-Hans',
        capcomZhHansCharacterNames: 'Official in profile bios at streetfighter.com/6/zh-hans/character/{slug}',
        spmovesChinese: 'https://www.spmoves.com/sp1/street_fighter_6/sf6_chs.html (in-game zh-Hans localization)',
      },
      slugMap: Object.fromEntries(CHARACTERS.map((c) => [c.id, { capcom: c.movelist, spmoves: c.spmovesId }])),
      generatedAt: new Date().toISOString(),
    },
    characters: {},
  };

  for (const char of CHARACTERS) {
    const capcom = getCapcomMoves(enNs, char.movelist);
    const capcomJa = Object.fromEntries(getCapcomMoves(jaNs, char.movelist).map((m) => [m.id, m.name]));
    const sp = spmoves[char.id] || { throw: [], unique: [], special: [], super: [], common: [] };

    const throws = capcom.filter((m) => m.num >= 101 && m.num < 200);
    const unique = capcom.filter((m) => m.num >= 401 && m.num < 500);
    const specials = capcom.filter((m) => m.num >= 501 && m.num < 600);
    const supers = capcom.filter((m) => m.num >= 601 && m.num < 700);

    const zhThrows = zipByOrder(throws, sp.throw);
    const zhUnique = zipByOrder(unique, sp.unique);
    const zhSpecials = zipByOrder(specials, sp.special);
    const zhSupers = zipByOrder(supers, sp.super);

    const moves = {};
    for (const m of capcom) {
      const zh =
        zhThrows[m.name] || zhThrows[m.id] ||
        zhUnique[m.name] || zhUnique[m.id] ||
        zhSpecials[m.name] || zhSpecials[m.id] ||
        zhSupers[m.name] || zhSupers[m.id] ||
        null;
      moves[m.id] = { nameEn: m.name, nameJa: capcomJa[m.id] || null, nameZh: zh };
      moves[m.name] = { skillId: m.id, nameZh: zh, nameJa: capcomJa[m.id] || null };
    }

    output.characters[char.id] = {
      nameZh: char.nameZh,
      nameEn: char.nameEn,
      moves,
    };
  }

  const outPath = new URL('./sf6-zh-names-out.json', import.meta.url);
  fs.writeFileSync(outPath, JSON.stringify(output, null, 2), 'utf8');
  process.stderr.write(`Wrote ${outPath.pathname}\n`);

  // stats
  let matched = 0, total = 0;
  for (const c of Object.values(output.characters)) {
    for (const m of Object.values(c.moves)) {
      if (m.nameEn) {
        total++;
        if (m.nameZh) matched++;
      }
    }
  }
  process.stderr.write(`Matched ${matched}/${total} moves with Chinese names\n`);
}

main().catch((e) => { console.error(e); process.exit(1); });
