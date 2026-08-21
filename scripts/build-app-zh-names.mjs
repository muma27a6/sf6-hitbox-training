/**
 * 生成 packages/client/.../zh-names.json
 * - 角色名：Capcom 官方简体中文（tools/sf6-zh-en-moves.json）
 * - 必杀/超杀：优先 sf6-zh-names-clean.json（游戏内 zh-Hans）
 * - 特殊技/投技等：tools/sf6-zh-en-moves.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const toolsPath = path.resolve(__dirname, '../tools/sf6-zh-en-moves.json');
const cleanPath = path.resolve(__dirname, './sf6-zh-names-clean.json');
const outPath = path.resolve(__dirname, '../packages/client/src/common/skills/data/zh-names.json');

const tools = JSON.parse(fs.readFileSync(toolsPath, 'utf8'));
const clean = JSON.parse(fs.readFileSync(cleanPath, 'utf8')).characters;

/** Capcom 亚洲官方译名覆盖 */
const OFFICIAL_CHAR = {
  'e-honda': '本田',
  'dee-jay': '迪·杰',
};

const output = {};

/** 过滤抓取污染的错误键名 */
function isValidMoveKey(key) {
  if (key.startsWith('_') || !key.trim()) return false;
  if (/[（）ボ]/.test(key)) return false;
  if (/to activate/i.test(key)) return false;
  if (/^[\s(]/.test(key)) return false;
  return true;
}

for (const [id, toolChar] of Object.entries(tools)) {
  const cleanChar = clean[id];
  const moves = {};

  if (cleanChar?.moves) {
    for (const [key, val] of Object.entries(cleanChar.moves)) {
      if (key.startsWith('skill_name_') || !val || val === null) continue;
      if (!isValidMoveKey(key)) continue;
      moves[key] = val;
    }
  }

  for (const group of ['special', 'super', 'unique', 'throws']) {
    const block = toolChar.moves?.[group];
    if (!block || typeof block !== 'object') continue;
    for (const [en, zh] of Object.entries(block)) {
      if (!isValidMoveKey(en) || !zh) continue;
      if (!moves[en]) moves[en] = zh;
    }
  }

  output[id] = {
    nameZh: OFFICIAL_CHAR[id] ?? toolChar.nameZh ?? cleanChar?.nameZh ?? id,
    nameEn: toolChar.nameEn ?? cleanChar?.nameEn ?? id,
    moves,
  };
}

fs.writeFileSync(outPath, JSON.stringify(output, null, 2), 'utf8');
console.log('Wrote', outPath);
console.log('Characters:', Object.keys(output).length);
