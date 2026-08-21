import type { Skill } from '@core';

export interface ImpSkill extends Skill {
  commandView: string;
  extends?: ImpSkill;
}

export type CharacterId =
  | 'aki'
  | 'akuma'
  | 'alex'
  | 'blanka'
  | 'c-viper'
  | 'cammy'
  | 'chun-li'
  | 'dee-jay'
  | 'dhalsim'
  | 'e-honda'
  | 'ed'
  | 'elena'
  | 'guile'
  | 'jamie'
  | 'jp'
  | 'juri'
  | 'ken'
  | 'kimberly'
  | 'lily'
  | 'luke'
  | 'm-bison'
  | 'mai'
  | 'manon'
  | 'marisa'
  | 'rashid'
  | 'ryu'
  | 'sagat'
  | 'terry'
  | 'zangief';

export interface CharacterDef {
  id: CharacterId;
  name: string;
  nameEn: string;
  skills: ImpSkill[];
}
