import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, '../packages/client/src/common/skills/data');
const chars = [
  'aki',
  'akuma',
  'alex',
  'blanka',
  'c-viper',
  'cammy',
  'chun-li',
  'dee-jay',
  'dhalsim',
  'e-honda',
  'ed',
  'elena',
  'guile',
  'jamie',
  'jp',
  'juri',
  'ken',
  'kimberly',
  'lily',
  'luke',
  'm-bison',
  'mai',
  'manon',
  'marisa',
  'rashid',
  'ryu',
  'sagat',
  'terry',
  'zangief',
];

fs.mkdirSync(outDir, { recursive: true });

const base =
  'https://ghproxy.net/https://raw.githubusercontent.com/kirin0198/SF6ComList/main/src/data/command-lists';

await Promise.all(
  chars.map(async (id) => {
    const url = `${base}/${id}.json`;
    for (let i = 0; i < 5; i++) {
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`${res.status}`);
        const text = await res.text();
        fs.writeFileSync(path.join(outDir, `${id}.json`), text);
        console.log('ok', id);
        return;
      } catch (e) {
        if (i === 4) throw new Error(`${id}: ${e}`);
        await new Promise((r) => setTimeout(r, 1000 * (i + 1)));
      }
    }
  }),
);

await import('./patch-command-lists.mjs');
await import('./build-app-zh-names.mjs');
console.log('done', chars.length);
