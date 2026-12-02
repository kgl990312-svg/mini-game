/* P02-S02 게임 (화나요·좋아요) — 움직임은 src/game/ 에서 직접 처리하고, 이 화면은 틀과 시작·멈춤만 맡음 */
import { useEffect, useRef } from 'react';
import { useApp } from '../AppContext.js';
import { DATA } from '../data/data.js';
import { createGame } from '../game/gameController.js';
import View from '../components/View.jsx';
import TopBar from '../components/TopBar.jsx';

export default function GameView() {
  const { state, setState, go, paused } = useApp();
  const mood = state.mood;
  const areaRef = useRef(null);
  const progressRef = useRef(null);
  const gameRef = useRef(null);

  useEffect(() => {
    const game = createGame({
      mood,
      area: areaRef.current,
      progressEl: progressRef.current,
      fills: [...progressRef.current.querySelectorAll('.game-progress__fill')],
      onFinish: ({ items, score, bestCombo }) => {
        setState((s) => ({ ...s, items, worn: { ...items }, score, bestCombo }));
        go('result');
      }
    });
    gameRef.current = game;
    return () => { game.stop(); gameRef.current = null; };
  }, [mood, setState, go]);

  /* 나가기 확인 팝업이 떠 있는 동안 멈춤 */
  useEffect(() => {
    const game = gameRef.current;
    if (!game) return;
    if (paused) game.pause(); else game.resume();
  }, [paused]);

  return (
    <View name="game" tone="mood" label="게임">
      <TopBar exit>
        {/* 진행 표시: 상의·하의·신발·액세서리 4칸 */}
        <div className="game-progress" role="img" data-mood={mood} ref={progressRef}>
          {DATA.slots.map((s) => (
            <span key={s} className="game-progress__seg"><span className="game-progress__fill" /></span>
          ))}
        </div>
      </TopBar>
      <div className="game" ref={areaRef} />
    </View>
  );
}
