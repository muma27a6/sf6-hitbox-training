import type { CharacterDef, CharacterId, ImpSkill } from './types';
import { buildAllCharacterSkills, listById, zhNames } from './buildSkills';

export type { CharacterDef, CharacterId, ImpSkill } from './types';
export * from './helpers';

const rosterIds = Object.keys(listById).sort((a, b) => {
  const na = zhNames[a]?.nameZh ?? a;
  const nb = zhNames[b]?.nameZh ?? b;
  return na.localeCompare(nb, 'zh-Hans-CN');
}) as CharacterId[];

export const characters: CharacterDef[] = rosterIds.map((id) => ({
  id,
  name: zhNames[id]?.nameZh ?? listById[id]!.characterName,
  nameEn: zhNames[id]?.nameEn ?? id,
  skills: buildAllCharacterSkills(id),
}));

export const defaultCharacterId: CharacterId = 'ryu';

export function getCharacter(id: CharacterId): CharacterDef {
  return characters.find((c) => c.id === id) ?? characters[0]!;
}

export function getCharacterSkills(id: CharacterId): ImpSkill[] {
  return getCharacter(id).skills;
}
