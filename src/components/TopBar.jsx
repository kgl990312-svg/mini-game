import { useRef } from 'react';
import { useApp } from '../AppContext.js';
import { restartClass } from '../data/data.js';
import { ExitIcon, SoundOffIcon, SoundOnIcon } from './Icons.jsx';

/* 상단 바: exit = 나가기 + 소리, 그 외 = 소리만 (오른쪽 정렬). children은 게임 진행 표시 자리 */
export default function TopBar({ exit = false, children }) {
  const { sound, toggleSound, askExit } = useApp();
  const soundRef = useRef(null);

  const onSound = () => {
    toggleSound();
    restartClass(soundRef.current, 'is-pop');
  };

  return (
    <header className={exit ? 'topbar' : 'topbar topbar--end'}>
      {exit && (
        <button className="btn-exit" onClick={askExit}><ExitIcon />나가기</button>
      )}
      <button
        ref={soundRef}
        className="btn-sound"
        aria-pressed={sound}
        aria-label={sound ? '소리 끄기' : '소리 켜기'}
        onClick={onSound}
      >
        {sound ? <SoundOnIcon /> : <SoundOffIcon />}
      </button>
      {children}
    </header>
  );
}
