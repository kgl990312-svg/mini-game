/* P02-S05 결과 */
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../AppContext.js';
import { asset } from '../lib/assets.js';
import { Sound } from '../lib/sound.js';
import { DATA, mallangTrimImg, randomSpecials } from '../data/data.js';
import View from '../components/View.jsx';
import TopBar from '../components/TopBar.jsx';
import ItemCard from '../components/ItemCard.jsx';

/* 주사위: 0은 굴리기 전(눈 없음), 1~3은 나온 수 */
const diceImg = (n) => asset(`P02/dice_${n}.webp`);
[0, 1, 2, 3].forEach((n) => { new Image().src = diceImg(n); });

export default function ResultView() {
  const { state } = useApp();
  return (
    <View name="result" tone="mood" label="결과">
      <TopBar exit />
      {state.mood === 'sad' ? <SadResult /> : <GameResult />}
    </View>
  );
}

function GameResult() {
  const { state, go } = useApp();
  const { mood, items, specials } = state;
  return (
    <div className="result">
      <div className="result__hero">
        <img className="result__burst" src={asset(`P02/result_burst_${mood}.webp`)} alt="" aria-hidden="true" />
        <img className="result__mallang" src={mallangTrimImg(mood)} alt={`${DATA.moods[mood].label} 말랑이`} />
      </div>
      <h1 className="title title--26 result__title">{DATA.moods[mood].result}</h1>
      <p className="result__label">받은 아이템</p>
      <div className="result__items">
        {DATA.slots.map((s, i) => <ItemCard key={s} id={items[s]} delay={150 + i * 120} />)}
      </div>
      <p className="result__label result__label--special">✦ 특별 아이템</p>
      <div className="result__specials">
        {specials.map((id, i) => <ItemCard key={id} id={id} delay={650 + i * 120} />)}
      </div>
      <button className="btn btn--primary result__go" onClick={() => go('decorate')}>말랑이 꾸미러 가기</button>
    </div>
  );
}

function SadResult() {
  const { state, setState, go } = useApp();
  const { items, specials, worry } = state;
  const [face, setFace] = useState(0);
  const [rolling, setRolling] = useState(false);
  const [rolled, setRolled] = useState(0);   /* 나온 수 (0 = 아직 안 굴림) */
  const timers = useRef({ spin: 0, done: 0 });

  useEffect(() => () => { clearInterval(timers.current.spin); clearTimeout(timers.current.done); }, []);

  const roll = () => {
    if (rolling || rolled) return;
    const n = 1 + Math.floor(Math.random() * 3);
    let k = 0;
    setRolling(true);
    Sound.play('dice');
    timers.current.spin = setInterval(() => { setFace(1 + (k++ % 3)); }, 90);
    timers.current.done = setTimeout(() => {
      clearInterval(timers.current.spin);
      setRolling(false); setFace(n); setRolled(n);
      setState((s) => ({ ...s, specials: randomSpecials(n) }));
    }, 650);
  };

  return (
    <div className="result result--sad">
      <div className="result__sad-hero">
        <img src={mallangTrimImg('sad')} alt="슬픈 파란 말랑이" />
        <div className="bubble">{DATA.worries[worry].comfort}</div>
      </div>
      <h1 className="title title--24 result__title">{DATA.moods.sad.result}</h1>
      <p className="result__label">받은 아이템</p>
      <div className="result__items">
        {DATA.slots.map((s, i) => <ItemCard key={s} id={items[s]} small delay={150 + i * 120} />)}
      </div>
      <div className="dice-box">
        <div className={'dice' + (rolling ? ' is-rolling' : '')} role="img" aria-label={face ? `주사위 ${face}` : '주사위'}>
          <img src={diceImg(face)} alt="" width="56" height="56" />
        </div>
        <p>마음을 털어놔 줘서 고마워요.<br />주사위를 굴려 보세요!</p>
      </div>
      <button className="btn btn--secondary dice-btn" onClick={roll} disabled={rolling || rolled > 0}>
        {rolled ? `주사위 굴리기 · ${rolled}가 나왔어요` : '주사위 굴리기'}
      </button>
      {rolled > 0 && (
        <div>
          <p className="result__label result__label--special">✦ 특별 아이템</p>
          <div className="result__specials">
            {specials.map((id, i) => <ItemCard key={id} id={id} small delay={i * 120} />)}
          </div>
        </div>
      )}
      <div className="result__spacer" />
      <button className="btn btn--primary" onClick={() => go('decorate')} disabled={!rolled}>말랑이 꾸미러 가기</button>
    </div>
  );
}
