import { iconMap } from '../iconMap';
import { Direct, findIndexOfInputHistories, matchCommand, presetDirects } from '@core';
import type { SkillDirectsTrigger, SkillTrigger } from '@core';
import { OtherKeys } from '../OtherKeys';
import type { ImpSkill } from './types';

export enum Priorities {
  DEF,
  SP,
  SA,
  OD,
  SPOD,
}

export type Strength = 'L' | 'M' | 'H';
export type ButtonFamily = 'punch' | 'kick';

export const punches = [OtherKeys.LP, OtherKeys.MP, OtherKeys.HP];
export const punches2 = [
  [OtherKeys.LP, OtherKeys.MP],
  [OtherKeys.LP, OtherKeys.HP],
  [OtherKeys.MP, OtherKeys.HP],
];
export const punches3 = [[OtherKeys.LP, OtherKeys.MP, OtherKeys.HP]];
export const anyPunch: SkillTrigger = (i) => punches.filter((k) => i.others.includes(k));
export const anyPunch2: SkillTrigger = (i) =>
  punches2.find((ks) => ks.every((k) => i.others.includes(k)));
export const anyPunch3: SkillTrigger = (i) =>
  punches3.find((ks) => ks.every((k) => i.others.includes(k)));

export const kicks = [OtherKeys.LK, OtherKeys.MK, OtherKeys.HK];
export const kicks2 = [
  [OtherKeys.LK, OtherKeys.MK],
  [OtherKeys.LK, OtherKeys.HK],
  [OtherKeys.MK, OtherKeys.HK],
];
export const anyKick: SkillTrigger = (i) => kicks.filter((k) => i.others.includes(k));
export const anyKick2: SkillTrigger = (i) =>
  kicks2.find((ks) => ks.every((k) => i.others.includes(k)));

function exact(key: string): SkillTrigger {
  return (i) => (i.others.includes(key) ? [key] : void 0);
}

export const lightPunch = exact(OtherKeys.LP);
export const mediumPunch = exact(OtherKeys.MP);
export const heavyPunch = exact(OtherKeys.HP);
export const lightKick = exact(OtherKeys.LK);
export const mediumKick = exact(OtherKeys.MK);
export const heavyKick = exact(OtherKeys.HK);

const punchTriggers: Record<Strength, SkillTrigger> = {
  L: lightPunch,
  M: mediumPunch,
  H: heavyPunch,
};
const kickTriggers: Record<Strength, SkillTrigger> = {
  L: lightKick,
  M: mediumKick,
  H: heavyKick,
};
const punchLabels: Record<Strength, string> = { L: 'lp', M: 'mp', H: 'hp' };
const kickLabels: Record<Strength, string> = { L: 'lk', M: 'mk', H: 'hk' };
const strengthNames: Record<Strength, string> = { L: '轻', M: '中', H: '重' };

export function viewOf(directKey: string): string {
  const directs = (presetDirects as Record<string, Direct[] | ((...args: never[]) => boolean)>)[
    directKey
  ];
  if (!directs || typeof directs === 'function') return String(directKey);
  return directs.map((d) => iconMap[d]).join('');
}

export function createODSkill(
  skill: ImpSkill,
  family: ButtonFamily,
  priority = Priorities.OD,
): ImpSkill {
  const odLabel = family === 'punch' ? 'pp' : 'kk';
  const commandBase = skill.commandView.replace(/ \+ (lp|mp|hp|lk|mk|hk)$/, '');
  return {
    ...skill,
    extends: skill,
    matchPriority: priority,
    name: 'OD' + skill.name.replace(/^[轻重中]/, ''),
    commandView: `${commandBase} + ${odLabel}`,
    trigger: family === 'punch' ? anyPunch2 : anyKick2,
  };
}

export interface StrengthSkillOptions {
  name: string | ((s: Strength) => string);
  /** OD 名称；默认 `OD` + 基础名 */
  odName?: string;
  /** 指令前缀，例如 `↓↙←` 或 `360` */
  commandPrefix: string;
  button: ButtonFamily;
  directs: Direct[][] | SkillDirectsTrigger;
  matchPriority?: number;
  limitFrame?: number;
  strengths?: Strength[];
  /** 额外前缀文案，如「空中 」 */
  viewPrefix?: string;
}

/** 按轻/中/重拆成独立招式，并附带一条 OD */
export function createStrengthSkills(opts: StrengthSkillOptions): ImpSkill[] {
  const {
    button,
    commandPrefix,
    directs,
    matchPriority = Priorities.DEF,
    limitFrame = 20,
    strengths = ['L', 'M', 'H'],
    viewPrefix = '',
  } = opts;
  const triggers = button === 'punch' ? punchTriggers : kickTriggers;
  const labels = button === 'punch' ? punchLabels : kickLabels;
  const baseName = typeof opts.name === 'string' ? opts.name : opts.name('H');

  const normals: ImpSkill[] = strengths.map((s) => {
    const name = typeof opts.name === 'function' ? opts.name(s) : `${strengthNames[s]}${opts.name}`;
    return {
      matchPriority,
      limitFrame,
      name,
      commandView: `${viewPrefix}${commandPrefix} + ${labels[s]}`,
      directs,
      trigger: triggers[s],
    };
  });

  const odBase = normals[normals.length - 1]!;
  const od = createODSkill(
    { ...odBase, name: baseName },
    button,
    matchPriority >= Priorities.SP ? Priorities.SPOD : Priorities.OD,
  );
  od.name = opts.odName ?? `OD${typeof opts.name === 'string' ? opts.name : baseName}`;
  od.commandView = `${viewPrefix}${commandPrefix} + ${button === 'punch' ? 'pp' : 'kk'}`;

  return [od, ...normals];
}

const driveParryKeys = [OtherKeys.MK, OtherKeys.MP];
const lOrR = [Direct.Left, Direct.Right];

/** 街霸6通用：斗气疾跑 */
export const DriveRush: ImpSkill = {
  matchPriority: Priorities.DEF,
  limitFrame: 20,
  name: '斗气疾跑',
  commandView: `mk,mp + ${viewOf('66')}`,
  directs: (ih, skill, frame) => {
    const match = matchCommand(presetDirects['66'] as Direct[], ih, skill.limitFrame, frame);
    if (!match) return false;
    const i = findIndexOfInputHistories(ih, skill.limitFrame, frame, (h) => {
      return driveParryKeys.every((k) => h.others.includes(k));
    });
    return i > -1;
  },
  trigger: (ih) => {
    if (lOrR.includes(ih.direct)) return [ih.direct];
    if (driveParryKeys.every((k) => ih.others.includes(k))) return driveParryKeys;
    return void 0;
  },
};
