export type CommandCategory =
  | 'normal'
  | 'unique'
  | 'special'
  | 'super'
  | 'throw'
  | 'drive'
  | 'target-combo';

export type StrengthLevel = 'L' | 'M' | 'H' | 'OD';

export interface ComboStep {
  type: 'normal' | 'charge';
  directions?: string[];
  chargeDir?: string;
  releaseDir?: string;
  button: string;
  isOD?: boolean;
}

export interface StrengthVariant {
  strength: StrengthLevel;
  notation: string;
  steps: ComboStep[];
}

export interface CommandMove {
  id: string;
  name: string;
  nameEn: string;
  category: CommandCategory;
  notation: string;
  steps: ComboStep[];
  variants?: StrengthVariant[];
}

export interface CharacterCommandList {
  characterId: string;
  characterName: string;
  moves: CommandMove[];
}

export interface ZhCharacterNames {
  nameZh: string;
  nameEn: string;
  moves: Record<string, string>;
}
