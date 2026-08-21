import { Direct, presetDirects } from '@core';
import type { SkillDirectsTrigger, SkillTrigger } from '@core';
import { iconMap } from '../iconMap';
import type {
  CharacterCommandList,
  ComboStep,
  CommandMove,
  StrengthLevel,
} from './commandListTypes';
import {
  Priorities,
  anyKick,
  anyKick2,
  anyPunch,
  anyPunch2,
  anyPunch3,
  DriveRush,
  heavyKick,
  heavyPunch,
  lightKick,
  lightPunch,
  mediumKick,
  mediumPunch,
} from './helpers';
import type { ImpSkill } from './types';
import type { ZhCharacterNames } from './commandListTypes';

import zhNamesJson from './data/zh-names.json';

const zhNames = zhNamesJson as Record<string, ZhCharacterNames>;

const NUMPAD: Record<string, Direct> = {
  '1': Direct.DownLeft,
  '2': Direct.Down,
  '3': Direct.DownRight,
  '4': Direct.Left,
  '5': Direct.None,
  '6': Direct.Right,
  '7': Direct.UpLeft,
  '8': Direct.Up,
  '9': Direct.UpRight,
};

const STRENGTH_BUTTON: Record<StrengthLevel, SkillTrigger> = {
  L: lightPunch,
  M: mediumPunch,
  H: heavyPunch,
  OD: anyPunch2,
};

const STRENGTH_KICK: Record<StrengthLevel, SkillTrigger> = {
  L: lightKick,
  M: mediumKick,
  H: heavyKick,
  OD: anyKick2,
};

const STRENGTH_LABEL: Record<StrengthLevel, string> = {
  L: 'lp',
  M: 'mp',
  H: 'hp',
  OD: 'pp',
};

const STRENGTH_KLABEL: Record<StrengthLevel, string> = {
  L: 'lk',
  M: 'mk',
  H: 'hk',
  OD: 'kk',
};

const PRACTICE_CATEGORIES = new Set(['special', 'super', 'unique']);

const commandListModules = import.meta.glob('./data/*.json', {
  eager: true,
  import: 'default',
}) as Record<string, CharacterCommandList>;

function numpadToDirects(nums: string[]): Direct[] {
  return nums.map((n) => NUMPAD[n] ?? Direct.None);
}

function isKickButton(btn: string): boolean {
  return btn === 'KK' || btn.endsWith('K') || btn === 'k';
}

function stripSaSuffix(nameEn: string): string {
  return nameEn.replace(/\s*\(SA\d\)\s*$/i, '').trim();
}

function resolveMoveNameZh(charId: string, move: CommandMove): string {
  const moves = zhNames[charId]?.moves;
  const candidates = [move.nameEn, stripSaSuffix(move.nameEn)];
  if (moves) {
    for (const key of candidates) {
      if (moves[key]) return moves[key];
      const lower = key.toLowerCase();
      for (const [en, zh] of Object.entries(moves)) {
        if (en.toLowerCase() === lower && zh) return zh;
      }
    }
  }
  if (/[\u4e00-\u9fa5]/.test(move.name)) return move.name;
  return stripSaSuffix(move.nameEn);
}

function sequenceKey(nums: string[]): string {
  return nums.join('');
}

function resolveDirects(steps: ComboStep[]): Direct[][] | SkillDirectsTrigger {
  if (!steps.length) return () => true;

  const step = steps[0]!;
  if (step.type === 'charge') {
    if (step.chargeDir === '4' && step.releaseDir === '6') return presetDirects['46'];
    if (step.chargeDir === '2' && step.releaseDir === '8') return presetDirects['28'];
  }

  const flat = steps.flatMap((s) => s.directions ?? []);
  if (!flat.length) return () => true;

  const key = sequenceKey(flat);
  const dirs = numpadToDirects(flat);

  const presetTable: Record<string, Direct[][] | SkillDirectsTrigger> = {
    '236': [presetDirects['236'] as Direct[]],
    '214': [presetDirects['214'] as Direct[]],
    '623': [
      presetDirects['623'] as Direct[],
      presetDirects['323'] as Direct[],
      presetDirects['6236'] as Direct[],
      presetDirects['636'] as Direct[],
    ],
    '2149': [presetDirects['2149'] as Direct[]],
    '22': [presetDirects['22'] as Direct[]],
    '236236': [presetDirects['236236'] as Direct[]],
    '214214': [presetDirects['214214'] as Direct[]],
    '63214': [presetDirects['63214'] as Direct[], presetDirects['41236'] as Direct[]],
  };

  if (key === '63214263214') return presetDirects['720'];
  if (key === '63214') return presetTable['63214']!;
  if (flat.length === 5 && flat.every((d) => ['6', '3', '2', '1', '4'].includes(d))) {
    return presetDirects['360'];
  }

  if (presetTable[key]) return presetTable[key]!;

  return [dirs];
}

function formatDirections(steps: ComboStep[]): string {
  if (!steps.length) return '';
  const step = steps[0]!;
  if (step.type === 'charge') {
    const c = iconMap[NUMPAD[step.chargeDir!] ?? Direct.None];
    const r = iconMap[NUMPAD[step.releaseDir!] ?? Direct.None];
    return `${c}(蓄力)${r}`;
  }
  const flat = steps.flatMap((s) => s.directions ?? []);
  if (!flat.length) return '';
  const key = sequenceKey(flat);
  if (key === '63214263214') return '720';
  if (flat.length === 5 && flat.every((d) => ['6', '3', '2', '1', '4'].includes(d))) return '360';
  return numpadToDirects(flat)
    .map((d) => iconMap[d])
    .join('');
}

function buttonLabel(btn: string, isOD?: boolean): string {
  if (isOD) return isKickButton(btn.replace('OD', '')) ? 'kk' : 'pp';
  const map: Record<string, string> = {
    LP: 'lp',
    MP: 'mp',
    HP: 'hp',
    LK: 'lk',
    MK: 'mk',
    HK: 'hk',
    PP: 'ppp',
  };
  return map[btn] ?? btn.toLowerCase();
}

function triggerForButton(btn: string, isOD?: boolean): SkillTrigger | undefined {
  if (btn === 'PP') return anyPunch3;
  if (isOD) return isKickButton(btn) ? anyKick2 : anyPunch2;
  const map: Record<string, SkillTrigger> = {
    LP: lightPunch,
    MP: mediumPunch,
    HP: heavyPunch,
    LK: lightKick,
    MK: mediumKick,
    HK: heavyKick,
  };
  return map[btn];
}

function priorityFor(move: CommandMove, strength?: StrengthLevel): number {
  if (move.category === 'super') return Priorities.SA;
  if (strength === 'OD') {
    const btn = move.variants?.find((v) => v.strength === 'OD')?.steps[0]?.button ?? '';
    return btn.includes('623') || move.notation.includes('623') ? Priorities.SPOD : Priorities.OD;
  }
  if (
    move.notation.includes('623') ||
    move.notation.includes('360') ||
    move.notation.includes('720')
  )
    return Priorities.SP;
  return Priorities.DEF;
}

function limitFrameFor(move: CommandMove): number {
  if (move.notation.includes('720')) return 60;
  if (move.category === 'super') return 30;
  if (move.notation.includes('360')) return 50;
  if (move.notation.includes('2149') || move.notation.includes('j360')) return 25;
  return 20;
}

function viewPrefixFor(notation: string): string {
  if (notation.startsWith('j') || notation.includes('空中')) return '空中 ';
  return '';
}

function buildVariantSkill(
  charId: string,
  move: CommandMove,
  strength: StrengthLevel,
  steps: ComboStep[],
): ImpSkill | null {
  const step = steps[0];
  if (!step) return null;
  const kick = isKickButton(step.button);
  const trigger =
    strength === 'OD'
      ? kick
        ? anyKick2
        : anyPunch2
      : kick
      ? STRENGTH_KICK[strength]
      : STRENGTH_BUTTON[strength];
  if (!trigger) return null;

  const prefix = viewPrefixFor(move.notation);
  const dirText = formatDirections(steps);
  const btnText =
    strength === 'OD'
      ? kick
        ? 'kk'
        : 'pp'
      : kick
      ? STRENGTH_KLABEL[strength]
      : STRENGTH_LABEL[strength];

  const nameBase = resolveMoveNameZh(charId, move);
  const name = strength === 'OD' ? `OD${nameBase}` : nameBase;

  return {
    matchPriority: priorityFor(move, strength),
    limitFrame: limitFrameFor(move),
    name,
    commandView: `${prefix}${dirText}${dirText ? ' + ' : ''}${btnText}`,
    directs: resolveDirects(steps),
    trigger,
  };
}

function buildSingleSkill(charId: string, move: CommandMove): ImpSkill[] {
  const step = move.steps[0];
  if (!step) return [];

  const isOD = step.isOD;
  let trigger = triggerForButton(step.button, isOD);
  if (!trigger) {
    if (move.notation.includes('+P') || move.notation.endsWith('P')) trigger = anyPunch;
    else if (move.notation.includes('+K') || move.notation.endsWith('K')) trigger = anyKick;
    else if (step.button === 'PP') trigger = anyPunch3;
    else return [];
  }

  const prefix = viewPrefixFor(move.notation);
  const dirText = formatDirections(move.steps);
  const btnText = buttonLabel(step.button, isOD);

  return [
    {
      matchPriority: priorityFor(move),
      limitFrame: limitFrameFor(move),
      name: resolveMoveNameZh(charId, move),
      commandView: `${prefix}${dirText}${dirText ? ' + ' : ''}${btnText}`,
      directs: resolveDirects(move.steps),
      trigger,
    },
  ];
}

function buildMoveSkills(charId: string, move: CommandMove): ImpSkill[] {
  if (!PRACTICE_CATEGORIES.has(move.category)) return [];

  if (move.variants?.length) {
    const order: StrengthLevel[] = ['OD', 'H', 'M', 'L'];
    const skills: ImpSkill[] = [];
    for (const s of order) {
      const v = move.variants.find((x) => x.strength === s);
      if (!v) continue;
      const skill = buildVariantSkill(charId, move, s, v.steps);
      if (skill) skills.push(skill);
    }
    return skills;
  }

  return buildSingleSkill(charId, move);
}

export function buildCharacterSkills(charId: string, list: CharacterCommandList): ImpSkill[] {
  const skills: ImpSkill[] = [DriveRush];
  for (const move of list.moves) {
    skills.push(...buildMoveSkills(charId, move));
  }
  return skills;
}

const listById: Record<string, CharacterCommandList> = {};
for (const [path, data] of Object.entries(commandListModules)) {
  if (path.includes('zh-names')) continue;
  listById[data.characterId] = data;
}

export function getCommandList(charId: string): CharacterCommandList | undefined {
  return listById[charId];
}

export function buildAllCharacterSkills(charId: string): ImpSkill[] {
  const list = listById[charId];
  if (!list) return [DriveRush];
  return buildCharacterSkills(charId, list);
}

export { zhNames, listById };
