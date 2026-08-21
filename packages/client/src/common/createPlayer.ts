import { KeyboardInput, Player, type SOCD, socdN, XboxGamepadInput } from '@core';
import { HitBoxInput } from '@/routes/app/components';
import {
  defaultCharacterId,
  getCharacterSkills,
  type CharacterId,
  type ImpSkill,
} from '@/common/skills';
import { gamepadMap, keyboardMap } from '@/common/keymap';
import { handle3X } from '@/common/handle3X';

export function createPlayer(initialCharacter: CharacterId = defaultCharacterId) {
  let _socd = socdN;
  const socd: SOCD = (d) => _socd(d);
  const hbi = new HitBoxInput(socd, handle3X);
  let skillList = getCharacterSkills(initialCharacter);
  const xboxInput = new XboxGamepadInput(gamepadMap, socd, handle3X);
  const player = new Player(skillList, [
    xboxInput,
    new KeyboardInput(keyboardMap, socd, handle3X),
    hbi,
  ]);

  return {
    setSocd: (next: SOCD) => (_socd = next),
    setCharacter: (id: CharacterId): ImpSkill[] => {
      skillList = getCharacterSkills(id);
      player.setSkills(skillList);
      player.clearInputs();
      return skillList;
    },
    player,
    xboxInput,
    get skillList() {
      return skillList;
    },
    hitboxInput: hbi,
  };
}
