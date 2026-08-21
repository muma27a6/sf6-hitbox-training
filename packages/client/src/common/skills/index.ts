import type { CharacterDef, CharacterId, ImpSkill } from './types';
import { juriSkills } from './juri';
import { zangiefSkills } from './zangief';

export type { CharacterDef, CharacterId, ImpSkill } from './types';
export * from './helpers';

export const characters: CharacterDef[] = [
  {
    id: 'juri',
    name: '韩蛛俐',
    nameEn: 'Juri',
    skills: juriSkills,
  },
  {
    id: 'zangief',
    name: '老桑',
    nameEn: 'Zangief',
    skills: zangiefSkills,
  },
];

export const defaultCharacterId: CharacterId = 'juri';

export function getCharacter(id: CharacterId): CharacterDef {
  return characters.find((c) => c.id === id) ?? characters[0]!;
}

export function getCharacterSkills(id: CharacterId): ImpSkill[] {
  return getCharacter(id).skills;
}
