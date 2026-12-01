/* P02-S04 쪽지 날려 보내기 (슬퍼요) — 쪽지를 위로 밀어 날려 보내기 (조작 한 번) */
import { useEffect, useRef } from 'react';
import { useApp } from '../AppContext.js';
import { asset } from '../lib/assets.js';
import { Sound } from '../lib/sound.js';
import { DATA, randomItem } from '../data/data.js';
import View from '../components/View.jsx';
import TopBar from '../components/TopBar.jsx';

const REST = 'rotate(-6deg)';

export default function NoteView() {
  const { state, setState, go } = useApp();
  const paperRef = useRef(null);
  const drag = useRef({ startY: null, dy: 0, sent: false });
  const timer = useRef(0);

  useEffect(() => {
    paperRef.current.style.transform = REST;
    return () => clearTimeout(timer.current);
  }, []);

  const send = () => {
    const d = drag.current, paper = paperRef.current;
    if (d.sent) return; d.sent = true;
    const items = {};
    DATA.slots.forEach((s) => { items[s] = randomItem(state.mood, s); });   /* 칸마다 1개, 위로 아이템 4개 */
    setState((s) => ({ ...s, items, worn: { ...items } }));
    paper.classList.add('is-flying');
    Sound.play('whoosh');
    paper.style.transform = 'translateY(-520px) rotate(-14deg) scale(.7)';
    timer.current = setTimeout(() => go('result'), 620);
  };

  const onPointerDown = (e) => {
    const d = drag.current;
    d.startY = e.clientY; d.dy = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
    paperRef.current.style.transition = 'none';
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (d.startY === null || d.sent) return;
    d.dy = Math.min(0, e.clientY - d.startY);
    paperRef.current.style.transform = `translateY(${d.dy}px) ${REST}`;
  };
  const onPointerUp = () => {
    const d = drag.current;
    if (d.startY === null) return;
    d.startY = null; paperRef.current.style.transition = '';
    if (d.dy < -80) send();
    else paperRef.current.style.transform = REST;
  };
  /* 키보드·스크린리더: 눌러서 날려 보내기 */
  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); send(); }
  };

  return (
    <View name="note" tone="mood" label="쪽지 날려 보내기">
      <TopBar exit />
      <div className="note">
        <svg className="note__arrow" aria-hidden="true" width="60" height="230" viewBox="0 0 60 230">
          <path d="M30 225V20" stroke="#9CC9EA" strokeWidth="4" strokeDasharray="2 12" strokeLinecap="round" />
          <path d="M14 34 30 16l16 18" stroke="#6EAEDD" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <button
          ref={paperRef}
          className="note__paper"
          aria-label="고민 쪽지. 위로 밀거나 눌러서 날려 보내요"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown}
        >
          <img src={asset('P02/trim/obj_note.webp')} alt="" width="170" draggable="false" />
        </button>
        <div className="note__hint">위로 밀어주세요</div>
      </div>
    </View>
  );
}
