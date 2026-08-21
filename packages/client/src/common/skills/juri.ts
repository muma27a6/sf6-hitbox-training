import { Direct, presetDirects } from '@core';
import type { ImpSkill } from './types';
import { Priorities, anyKick, anyPunch, createStrengthSkills, DriveRush, viewOf } from './helpers';

const tensenrinDirects: Direct[][] = [
  presetDirects['623'] as Direct[],
  presetDirects['323'] as Direct[],
  presetDirects['6236'] as Direct[],
  presetDirects['636'] as Direct[],
];

/** 风破阵 — 214+LK/MK/HK */
const fuhajinSkills = createStrengthSkills({
  name: '风破阵',
  commandPrefix: viewOf('214'),
  button: 'kick',
  directs: [presetDirects['214'] as Direct[]],
});

/** 碎破掌 / 暗拳杀 / 刚鹰杀 — 236+LK/MK/HK */
const fuhaFollowSkills = createStrengthSkills({
  name: (s) => ({ L: '碎破掌', M: '暗拳杀', H: '刚鹰杀' }[s]),
  odName: 'OD碎破掌系',
  commandPrefix: viewOf('236'),
  button: 'kick',
  directs: [presetDirects['236'] as Direct[]],
});

/** 转旋轮 — 623+LP/MP/HP */
const tensenrinSkills = createStrengthSkills({
  name: '转旋轮',
  commandPrefix: viewOf('623'),
  button: 'punch',
  directs: tensenrinDirects,
  matchPriority: Priorities.SP,
});

/** 刺空闪 — 空中 214↗+LK/MK/HK */
const shikuSenSkills = createStrengthSkills({
  name: '刺空闪',
  commandPrefix: viewOf('2149'),
  button: 'kick',
  directs: [presetDirects['2149'] as Direct[]],
  matchPriority: Priorities.SP,
  limitFrame: 25,
  viewPrefix: '空中 ',
});

/** SA1 杀界风破斩 — 236236+K（任意脚） */
const SA1: ImpSkill = {
  matchPriority: Priorities.SA,
  limitFrame: 30,
  name: '杀界风破斩',
  commandView: `${viewOf('236236')} + k`,
  directs: [presetDirects['236236'] as Direct[]],
  trigger: anyKick,
};

/** SA2 风水引擎 — 214214+P（任意拳） */
const SA2: ImpSkill = {
  matchPriority: Priorities.SA,
  limitFrame: 30,
  name: '风水引擎',
  commandView: `${viewOf('214214')} + p`,
  directs: [presetDirects['214214'] as Direct[]],
  trigger: anyPunch,
};

/** SA3 回旋断崖落 — 236236+P（任意拳） */
const SA3: ImpSkill = {
  matchPriority: Priorities.SA,
  limitFrame: 30,
  name: '回旋断崖落',
  commandView: `${viewOf('236236')} + p`,
  directs: [presetDirects['236236'] as Direct[]],
  trigger: anyPunch,
};

export const juriSkills: ImpSkill[] = [
  DriveRush,
  ...fuhajinSkills,
  ...fuhaFollowSkills,
  ...tensenrinSkills,
  ...shikuSenSkills,
  SA1,
  SA2,
  SA3,
];
