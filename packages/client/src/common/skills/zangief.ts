import { Direct, presetDirects } from '@core';
import type { ImpSkill } from './types';
import {
  Priorities,
  anyKick,
  anyPunch,
  anyPunch3,
  createStrengthSkills,
  DriveRush,
  heavyKick,
  viewOf,
} from './helpers';

/** 双重飞天连环踢 — PPP（无方向） */
const DoubleLariat: ImpSkill = {
  matchPriority: Priorities.DEF,
  limitFrame: 12,
  name: '双重飞天连环踢',
  commandView: `ppp`,
  directs: () => true,
  trigger: anyPunch3,
};

/** 螺旋打桩机 — 360+LP/MP/HP */
const screwPiledriverSkills = createStrengthSkills({
  name: '螺旋打桩机',
  commandPrefix: '360',
  button: 'punch',
  directs: presetDirects['360'],
  matchPriority: Priorities.SP,
  limitFrame: 50,
});

/** 罗宋汤炸药 — 空中 360+LK/MK/HK */
const borschtDynamiteSkills = createStrengthSkills({
  name: '罗宋汤炸药',
  commandPrefix: '360',
  button: 'kick',
  directs: presetDirects['360'],
  matchPriority: Priorities.SP,
  limitFrame: 50,
  viewPrefix: '空中 ',
});

/** 俄罗斯过肩摔（近）/ 西伯利亚特快（远）— 63214+LK/MK/HK */
const russianSuplexSkills = createStrengthSkills({
  name: '俄罗斯过肩摔/西伯利亚特快',
  commandPrefix: viewOf('63214'),
  button: 'kick',
  directs: [presetDirects['63214'] as Direct[], presetDirects['41236'] as Direct[]],
  matchPriority: Priorities.SP,
  limitFrame: 35,
});

/** 冻原风暴 — 22+HK（仅重脚） */
const TundraStorm: ImpSkill = {
  matchPriority: Priorities.DEF,
  limitFrame: 20,
  name: '冻原风暴',
  commandView: `${viewOf('22')} + hk`,
  directs: [presetDirects['22'] as Direct[]],
  trigger: heavyKick,
};

/** SA1 空中俄罗斯猛击 — 236236+K */
const SA1: ImpSkill = {
  matchPriority: Priorities.SA,
  limitFrame: 30,
  name: '空中俄罗斯猛击',
  commandView: `${viewOf('236236')} + k`,
  directs: [presetDirects['236236'] as Direct[]],
  trigger: anyKick,
};

/** SA2 旋风飞天连环踢 — 214214+P */
const SA2: ImpSkill = {
  matchPriority: Priorities.SA,
  limitFrame: 30,
  name: '旋风飞天连环踢',
  commandView: `${viewOf('214214')} + p`,
  directs: [presetDirects['214214'] as Direct[]],
  trigger: anyPunch,
};

/** SA3 波修瓦大风暴破坏 — 720+P */
const SA3: ImpSkill = {
  matchPriority: Priorities.SA,
  limitFrame: 60,
  name: '波修瓦大风暴破坏',
  commandView: `720 + p`,
  directs: presetDirects['720'],
  trigger: anyPunch,
};

export const zangiefSkills: ImpSkill[] = [
  DriveRush,
  DoubleLariat,
  ...screwPiledriverSkills,
  ...borschtDynamiteSkills,
  ...russianSuplexSkills,
  TundraStorm,
  SA1,
  SA2,
  SA3,
];
