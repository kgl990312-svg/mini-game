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
const emptyState = (mood = null) => ({ mood, answers: [], items: {}, extras: {}, rerolls: 0, worn: {}, score: 0, bestCombo: 0 });

export default function App() {
  const [view, setView] = useState('home');
  const [state, setState] = useState(emptyState);
  const [sound, setSound] = useState(false);
  const [popup, setPopup] = useState(null);     /* { kind: 'exit' } | { kind: 'custom', ... } */
  const [spread, setSpread] = useState(null);   /* 기분 고를 때 퍼지는 색 원 */
  const screenRef = useRef(null);
  const firstRender = useRef(true);
  const choosing = useRef(false);    /* 기분 버튼을 두 번 눌러도 한 번만 처리 */
  const ignorePop = useRef(false);   /* 앱이 직접 history.back()을 부를 때 생기는 popstate는 무시 */

  /* 휴대폰 '뒤로 가기' 처리 (2026-12-01)
     홈이 아닌 화면에 들어가면 브라우저 기록을 하나 쌓아 둠 → 뒤로 가기를 눌러도 사이트를 나가지 않고
     화면 안의 [나가기]처럼 동작. 앱 안에서 홈으로 돌아오면 쌓아 둔 기록을 되돌림 */
  const go = useCallback((name) => {
    setPopup(null);
    setView(name);
    choosing.current = false;
    const inApp = history.state && history.state.gm === 'in';
    if (name !== 'home' && !inApp) history.pushState({ gm: 'in' }, '');
    if (name === 'home' && inApp) { ignorePop.current = true; history.back(); }
  }, []);

  /* 화면이 바뀌면 화면 자체로 초점을 옮겨 스크린리더가 새 화면을 읽게 함 (처음 홈은 제외) */
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    const el = screenRef.current.querySelector('[data-view]');
    if (el) el.focus({ preventScroll: true });
  }, [view]);

  const chooseMood = useCallback((mood, btn) => {
    if (choosing.current) return;
    choosing.current = true;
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
    /* 소리 켜기는 버튼을 누른 그 순간에 바로 처리 (브라우저는 누른 순간에만 소리를 켤 수 있음)
       2026-12-02: 켜면 짧은 "쏙" 소리로 켜졌다고 알려 줌 (이전: 켜도 아무 소리 없음) */
    const next = !Sound.enabled;
    Sound.enabled = next;
    if (next) { Sound.unlock(); Sound.play('dress'); }
    setSound(next);
  }, []);

  const askExit = useCallback(() => {
    /* 슬퍼요 질문은 아직 하나도 답하지 않았으면 잃을 게 없으니 바로 나감 */
    const nothingYet = view === 'worry' && Object.keys(state.items).length === 0;
    if (!EXIT_TEXT[view] || nothingYet) { go('home'); return; }
    setPopup({ kind: 'exit' });
  }, [view, go, state.items]);

  /* 뒤로 가기를 누르면: 팝업이 떠 있으면 팝업만 닫고(계속하기), 아니면 [나가기]를 누른 것과 같게 */
  const latest = useRef({});
  latest.current = { view, popup, askExit };
  useEffect(() => {
    if (!history.state) history.replaceState({ gm: 'base' }, '');
    const onPop = () => {
      if (ignorePop.current) { ignorePop.current = false; return; }
      const { view: v, popup: p, askExit: ask } = latest.current;
      if (v === 'home') return;                 /* 홈에서는 브라우저 기본 동작(사이트 나가기) */
      history.pushState({ gm: 'in' }, '');       /* 아직 화면 안이므로 기록을 다시 쌓음 */
      if (p) setPopup(null);
      else ask();
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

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
