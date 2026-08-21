import styles from './App.module.scss';
import {
  GamepadSettings,
  InputHistory,
  DefaultInputHistoryFontSize,
  InputViewer,
  KeyboardSettings,
  type OtherConfig,
  OtherSettings,
  SkillList,
  themes,
  useKeyboardSettings,
  useGamepadSettings,
  DefaultInputHistoryLength,
} from './components';
import { characters, createPlayer, defaultCharacterId, type CharacterId } from '@/common';
import { Checkbox, Select } from 'antd';
import { useLocalStorageState, useSkillMatch } from '@/hooks';
import { socdFW, socdLW, socdN } from '@core';
import { useMemo, useState } from 'react';

const socdMap = { socdN, socdLW, socdFW } as const;
const session = createPlayer(defaultCharacterId);

function App() {
  const [characterId, setCharacterId] = useLocalStorageState({
    storageKey: 'characterId',
    defaultValue: (): CharacterId => defaultCharacterId,
  });
  const [skillList, setSkillList] = useState(() => session.setCharacter(characterId));

  const [config, setConfig] = useLocalStorageState({
    storageKey: 'config',
    defaultValue: (): OtherConfig => ({
      socd: 'socdN',
      theme: 'light',
      location: session.player.location,
      inputHistory: {
        fontSize: DefaultInputHistoryFontSize,
        length: DefaultInputHistoryLength,
        layout: 'vertical',
        only: false,
      },
      visibles: {
        skillList: true,
        hitbox: true,
        inputViewer: true,
        skillMatch: true,
      },
    }),
    onChange(v, p): void {
      session.setSocd(socdMap[v.socd]);
      session.player.location = v.location;
      if (p?.theme !== v.theme) {
        const prefix = 'theme-';
        document.body.classList.remove(...themes.map((t) => prefix + t));
        document.body.classList.add(prefix + v.theme);
      }
      session.player.inputManager.setHistoryMaxLen(v.inputHistory.length);
    },
  });
  const [skill, frame] = useSkillMatch(session.player, !config.inputHistory.only);

  const { gamepadConfig, setGamepadConfig, isGamepadClear, setGamepadClear } = useGamepadSettings(
    session.xboxInput,
    clearHistory,
  );
  const { isKeyboardClear, setKeyboardClear, setKeyboardConfig } =
    useKeyboardSettings(clearHistory);

  const characterOptions = useMemo(
    () =>
      characters.map((c) => ({
        value: c.id,
        label: `${c.name}（${c.nameEn}）`,
      })),
    [],
  );

  return (
    <div className={styles['_']}>
      <section className={styles['nav']}>
        <Checkbox
          checked={config.inputHistory.only}
          onChange={(e) =>
            setConfig({
              ...config,
              inputHistory: { ...config.inputHistory, only: e.target.checked },
            })
          }>
          <span style={{ color: 'pink' }}>只显示输入历史</span>
        </Checkbox>
        {!config.inputHistory.only && (
          <>
            <label className={styles['char']}>
              <span>角色</span>
              <Select
                value={characterId}
                style={{ width: 220 }}
                showSearch
                optionFilterProp="label"
                options={characterOptions}
                onChange={(id: CharacterId) => {
                  setCharacterId(id);
                  setSkillList(session.setCharacter(id));
                }}
              />
            </label>
            <GamepadSettings
              isClear={isGamepadClear}
              setClear={setGamepadClear}
              config={gamepadConfig}
              onChange={setGamepadConfig}
            />
            <KeyboardSettings
              isClear={isKeyboardClear}
              setClear={setKeyboardClear}
              onChange={setKeyboardConfig}
            />
            <OtherSettings
              config={config}
              onChange={setConfig}
              clearInputs={() => session.player.clearInputs()}
            />
            <a href="https://github.com/mengxinssfd/ftg-training">github</a>
          </>
        )}
      </section>
      <InputHistory
        inputHistories={session.player.inputManager.inputHistories}
        frame={frame}
        lay={config.inputHistory.layout}
        fontSize={config.inputHistory.fontSize}
      />
      {!config.inputHistory.only && (
        <>
          {config.visibles.inputViewer && (
            <InputViewer inputHistories={session.player.inputManager.inputHistories} />
          )}
          {config.visibles.skillMatch && (
            <div className="skill">
              <div>{skill?.commandView}</div>
              <div>{skill?.name}</div>
            </div>
          )}
          {config.visibles.hitbox && <session.hitboxInput.HitBox />}
          {config.visibles.skillList && <SkillList skillList={skillList} />}
        </>
      )}
    </div>
  );

  function clearHistory(): void {
    session.player.clearInputs();
  }
}

export default App;
