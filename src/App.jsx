/* 기분말랑 — 화면 전환과 상태 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppContext } from './AppContext.js';
import { Sound } from './lib/sound.js';
import Popup from './components/Popup.jsx';
import HomeView from './views/HomeView.jsx';
import GuideView from './views/GuideView.jsx';
import GameView from './views/GameView.jsx';
import WorryView from './views/WorryView.jsx';
import NoteView from './views/NoteView.jsx';
import ResultView from './views/ResultView.jsx';
import DecorateView from './views/DecorateView.jsx';
import RecordsView from './views/RecordsView.jsx';

const VIEWS = {
  home: HomeView,
  guide: GuideView,       /* P02-S01 안내 · 3·2·1 (화나요·좋아요) */
  game: GameView,         /* P02-S02 게임 (화나요·좋아요) */
  worry: WorryView,       /* P02-S03 마음 질문 4개 (슬퍼요) */
  note: NoteView,         /* P02-S04 쪽지 날려 보내기 (슬퍼요) */
  result: ResultView,     /* P02-S05 결과 */
  decorate: DecorateView, /* P03 꾸미기 */
  records: RecordsView    /* P04 기분 기록 */
};

/* 나가기: 잃을 것이 있을 때만 확인 팝업 */
const EXIT_TEXT = {
  game: ['지금 나가면 아이템을 받을 수 없어요.', '나갈까요?'],
  worry: ['지금 나가면 받은 아이템이 사라져요.', '나갈까요?'],
  note: ['지금 나가면 받은 아이템이 사라져요.', '나갈까요?'],
  result: ['지금 나가면 받은 아이템이 사라져요.', '나갈까요?'],
  decorate: ['지금 나가면 꾸민 말랑이가', '저장되지 않아요. 나갈까요?']
};

const MOOD_BG = { angry: 'var(--color-bg-angry)', happy: 'var(--color-bg-happy)', sad: 'var(--color-bg-sad)' };

/* rerolls: 남은 다시 뽑기 횟수(주사위로 정함) / extras: 칸별로 다시 뽑아서 더 받은 아이템 */
const emptyState = (mood = null) => ({ mood, answers: [], items: {}, extras: {}, rerolls: 0, worn: {}, score: 0 });

export default function App() {
  const [view, setView] = useState('home');
  const [state, setState] = useState(emptyState);
  const [sound, setSound] = useState(false);
  const [popup, setPopup] = useState(null);     /* { kind: 'exit' } | { kind: 'custom', ... } */
  const [spread, setSpread] = useState(null);   /* 기분 고를 때 퍼지는 색 원 */
  const screenRef = useRef(null);
  const firstRender = useRef(true);

  const go = useCallback((name) => {
    setPopup(null);
    setView(name);
  }, []);

  /* 화면이 바뀌면 화면 자체로 초점을 옮겨 스크린리더가 새 화면을 읽게 함 (처음 홈은 제외) */
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    const el = screenRef.current.querySelector('[data-view]');
    if (el) el.focus({ preventScroll: true });
  }, [view]);

  const chooseMood = useCallback((mood, btn) => {
    setState(emptyState(mood));
    const next = mood === 'sad' ? 'worry' : 'guide';
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { go(next); return; }
    const r = btn.getBoundingClientRect(), s = screenRef.current.getBoundingClientRect();
    setSpread({
      background: MOOD_BG[mood],
      left: (r.left - s.left + r.width / 2 - 20) + 'px',
      top: (r.top - s.top + r.height / 2 - 20) + 'px'
    });
    setTimeout(() => { go(next); setSpread(null); }, 420);
  }, [go]);

  const toggleSound = useCallback(() => {
    setSound((on) => {
      const next = !on;
      Sound.enabled = next;
      if (next) Sound.unlock();   /* 브라우저는 누른 순간에만 소리를 켤 수 있음 */
      return next;
    });
  }, []);

  const askExit = useCallback(() => {
    /* 슬퍼요 질문은 아직 하나도 답하지 않았으면 잃을 게 없으니 바로 나감 */
    const nothingYet = view === 'worry' && Object.keys(state.items).length === 0;
    if (!EXIT_TEXT[view] || nothingYet) { go('home'); return; }
    setPopup({ kind: 'exit' });
  }, [view, go, state.items]);

  const ctx = useMemo(() => ({
    view, go, state, setState, sound, toggleSound, askExit, chooseMood, setPopup,
    paused: popup !== null && popup.kind === 'exit'
  }), [view, go, state, sound, toggleSound, askExit, chooseMood, popup]);

  const Current = VIEWS[view];

  return (
    <AppContext.Provider value={ctx}>
      <div className="stage">
        <main className="screen" ref={screenRef} data-current-mood={state.mood || ''}>
          <Current key={view} />
          {spread && <div className="spread" style={spread} />}
          {popup && popup.kind === 'exit' && (
            <Popup focusSelector='[data-popup="stay"]' onEscape={() => setPopup(null)}>
              <p className="popup__text" id="popup-text">{EXIT_TEXT[view][0]}<br />{EXIT_TEXT[view][1]}</p>
              <div className="popup__actions">
                <button className="btn btn--secondary btn--popup" data-popup="leave" onClick={() => go('home')}>나가기</button>
                <button className="btn btn--primary btn--popup" data-popup="stay" onClick={() => setPopup(null)}>계속하기</button>
              </div>
            </Popup>
          )}
          {popup && popup.kind === 'custom' && (
            <Popup cardClass={popup.cardClass} focusSelector={popup.focusSelector}>
              {popup.content}
            </Popup>
          )}
        </main>
      </div>
    </AppContext.Provider>
  );
}
