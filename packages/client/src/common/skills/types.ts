import type { Skill } from '@core';

export interface ImpSkill extends Skill {
  commandView: string;
  extends?: ImpSkill;
}

export type CharacterId = 'juri' | 'zangief';

export interface CharacterDef {
  id: CharacterId;
  name: string;
  nameEn: string;
  skills: ImpSkill[];
}
