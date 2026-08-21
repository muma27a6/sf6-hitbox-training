/**
 * 补全 SF6ComList 数据源中缺失或错误的招式条目
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, '../packages/client/src/common/skills/data');

/** @type {Record<string, { upsert?: object[]; fix?: Record<string, object> }>} */
const PATCHES = {
  juri: {
    upsert: [
      {
        id: 'juri-shiku-sen',
        name: '疾空闪',
        nameEn: 'Shiku-sen',
        category: 'special',
        notation: 'j2149+K',
        steps: [],
        variants: [
          {
            strength: 'L',
            notation: 'j2149LK',
            steps: [{ type: 'normal', directions: ['2', '1', '4', '9'], button: 'LK' }],
          },
          {
            strength: 'M',
            notation: 'j2149MK',
            steps: [{ type: 'normal', directions: ['2', '1', '4', '9'], button: 'MK' }],
          },
          {
            strength: 'H',
            notation: 'j2149HK',
            steps: [{ type: 'normal', directions: ['2', '1', '4', '9'], button: 'HK' }],
          },
          {
            strength: 'OD',
            notation: 'ODj2149HK',
            steps: [
              { type: 'normal', directions: ['2', '1', '4', '9'], button: 'HK', isOD: true },
            ],
          },
        ],
      },
    ],
    fix: {
      'juri-sa3': {
        nameEn: 'Kaisen Dankai Raku (SA3)',
        notation: '236236+P',
        steps: [
          { type: 'normal', directions: ['2', '3', '6', '2', '3', '6'], button: 'LP' },
        ],
      },
      'juri-sa1': {
        notation: '236236+K',
        steps: [
          { type: 'normal', directions: ['2', '3', '6', '2', '3', '6'], button: 'LK' },
        ],
      },
    },
  },
  zangief: {
    upsert: [
      {
        id: 'zangief-russian-suplex',
        name: '俄式过背摔',
        nameEn: 'Russian Suplex',
        category: 'special',
        notation: '214+K',
        steps: [],
        variants: [
          {
            strength: 'L',
            notation: '214LK',
            steps: [{ type: 'normal', directions: ['2', '1', '4'], button: 'LK' }],
          },
          {
            strength: 'M',
            notation: '214MK',
            steps: [{ type: 'normal', directions: ['2', '1', '4'], button: 'MK' }],
          },
          {
            strength: 'H',
            notation: '214HK',
            steps: [{ type: 'normal', directions: ['2', '1', '4'], button: 'HK' }],
          },
          {
            strength: 'OD',
            notation: 'OD214HK',
            steps: [{ type: 'normal', directions: ['2', '1', '4'], button: 'HK', isOD: true }],
          },
        ],
      },
    ],
  },
  ryu: {
    fix: {
      'ryu-sa2': {
        nameEn: 'Shin Hashogeki (SA2)',
        notation: '214214+P',
        steps: [
          { type: 'normal', directions: ['2', '1', '4', '2', '1', '4'], button: 'LP' },
        ],
      },
      'ryu-sa3': {
        nameEn: 'Shin Shoryuken (SA3)',
        notation: '623623+P',
        steps: [
          { type: 'normal', directions: ['6', '2', '3', '6', '2', '3'], button: 'LP' },
        ],
      },
    },
  },
};

for (const [charId, patch] of Object.entries(PATCHES)) {
  const file = path.join(dataDir, `${charId}.json`);
  if (!fs.existsSync(file)) {
    console.warn('skip missing', charId);
    continue;
  }
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));

  if (patch.fix) {
    for (const move of data.moves) {
      const delta = patch.fix[move.id];
      if (delta) Object.assign(move, delta);
    }
  }

  if (patch.upsert) {
    for (const move of patch.upsert) {
      const idx = data.moves.findIndex((m) => m.id === move.id);
      if (idx >= 0) data.moves[idx] = move;
      else data.moves.push(move);
    }
  }

  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
  console.log('patched', charId);
}

console.log('done');
