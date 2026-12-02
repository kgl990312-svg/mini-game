/* P02-S01 안내 · 3·2·1 (화나요·좋아요) */
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../AppContext.js';
import { asset } from '../lib/assets.js';
import { DATA, happyObjImg, mallangTrimImg, restartClass } from '../data/data.js';
import View from '../components/View.jsx';
import TopBar from '../components/TopBar.jsx';

export default function GuideView() {
  const { state, go } = useApp();
  const mood = state.mood;
  const [n, setN] = useState(3);
  const countRef = useRef(null);

  useEffect(() => {
    let left = 3;
    const timer = setInterval(() => {
      left -= 1;
      if (left === 0) { clearInterval(timer); go('game'); return; }
      setN(left);
    }, 1000);
    return () => clearInterval(timer);
  }, [go]);

  /* 숫자가 바뀔 때마다 톡 튀는 효과 */
  useEffect(() => { if (n < 3) restartClass(countRef.current, 'is-tick'); }, [n]);

  const [line1, line2] = DATA.moods[mood].guide;
  const obj = mood === 'angry'
    ? <img className="guide__obj guide__obj--mallang" src={mallangTrimImg('angry')} alt="화난 빨간 말랑이" />
    : <img className="guide__obj guide__obj--happy" src={happyObjImg('sparkle')} alt="반짝이" />;

  return (
    <View name="guide" tone="mood" label="게임 안내">
      <TopBar exit />
      <div className="guide">
        <h1 className="title title--26">{line1}<br />{line2}</h1>
        <div className="guide__art">
          {obj}
          <span className="guide__ring" aria-hidden="true" />
          <img className="guide__finger" src={asset('P02/guide_finger.webp')} alt="" aria-hidden="true" width="80" height="110" />
        </div>
        <div className="guide__count" ref={countRef} aria-live="assertive">{n}</div>
        <p className="guide__mission">🎲 콤보 미션: 콤보 {DATA.game.missionCombo}번 달성하기</p>
        <p className="guide__soon">곧 시작해요</p>
      </div>
    </View>
  );
}
