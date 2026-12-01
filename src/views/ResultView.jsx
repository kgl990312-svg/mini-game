/* P02-S05 결과 — 세 기분 공통 (2026-12-01 변경)
   받은 아이템 4개 → '미션을 클리어해서 주사위를 받았어요!' → 주사위를 굴려 나온 수(1~3)만큼 특별 아이템
   (이전: 화나요·좋아요는 앞 구간보다 점수가 같거나 많으면 특별 아이템 +1, 주사위는 슬퍼요만) */
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../AppContext.js';
import { asset } from '../lib/assets.js';
import { Sound } from '../lib/sound.js';
import { DATA, mallangTrimImg, randomSpecials, sadComfort } from '../data/data.js';
import View from '../components/View.jsx';
import TopBar from '../components/TopBar.jsx';
import ItemCard from '../components/ItemCard.jsx';

/* 주사위: 0은 굴리기 전(눈 없음), 1~3은 나온 수 */
const diceImg = (n) => asset(`P02/dice_${n}.webp`);
const NUM_JOSA = { 1: '이', 2: '가', 3: '이' };   /* 1이 / 2가 / 3이 나왔어요 */
[0, 1, 2, 3].forEach((n) => { new Image().src = diceImg(n); });

export default function ResultView() {
  const { state, setState, go } = useApp();
  const { mood, items, specials } = state;
  const [face, setFace] = useState(0);
  const [phase, setPhase] = useState('idle');   /* idle 굴리기 전 → rolling 굴러가는 중 → landed 멈춤(결과 보여 줌) → done 확인 누름 */
  const [rolled, setRolled] = useState(0);      /* 나온 수 (0 = 아직 안 굴림) */
  const timers = useRef({ spin: 0, done: 0 });
  const boxRef = useRef(null);
  const okRef = useRef(null);
  const stageRef = useRef(null);
  const goRef = useRef(null);

  useEffect(() => () => { clearInterval(timers.current.spin); clearTimeout(timers.current.done); }, []);

  /* 주사위 화면이 떠 있는 동안 뒤쪽 화면은 누르거나 Tab으로 갈 수 없게 (inert)
     굴러가는 동안엔 주사위 화면에, 멈추면 [확인] 버튼에 초점 */
  useEffect(() => {
    const open = phase === 'rolling' || phase === 'landed';
    const box = boxRef.current;
    [box, box?.parentElement.querySelector('.topbar')].forEach((el) => { if (el) el.inert = open; });
    if (phase === 'rolling') stageRef.current?.focus();
    if (phase === 'landed') okRef.current?.focus();
  }, [phase]);

  /* 확인을 누르면: 작은 화면에선 특별 아이템과 꾸미기 버튼이 보이게 아래로 스크롤, 초점은 꾸미기 버튼으로 */
  useEffect(() => {
    if (phase !== 'done') return;
    const box = boxRef.current;
    if (box && box.scrollHeight > box.clientHeight) {
      box.scrollTo({ top: box.scrollHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    goRef.current?.focus({ preventScroll: true });
  }, [phase]);

  /* 굴리기: 화면이 어둡게 흐려지고 가운데 큰 주사위가 1.2초 굴러감 */
  const roll = () => {
    if (phase !== 'idle') return;
    const n = 1 + Math.floor(Math.random() * 3);
    let k = 0;
    setPhase('rolling');
    Sound.play('dice');
    timers.current.spin = setInterval(() => { setFace(1 + (k++ % 3)); }, 90);
    timers.current.done = setTimeout(() => {
      clearInterval(timers.current.spin);
      setFace(n); setRolled(n); setPhase('landed');
      setState((s) => ({ ...s, specials: randomSpecials(n) }));
    }, 1200);
  };

  const showSpecials = phase === 'done';

  return (
    <View name="result" tone="mood" label="결과">
      <TopBar exit />
      <div className={'result result--' + mood} ref={boxRef}>
        {mood === 'sad' ? <SadHero /> : <GameHero mood={mood} />}
        <h1 className="title title--24 result__title">{DATA.moods[mood].result}</h1>
        {mood !== 'sad' && <p className="result__score">점수 <b>{state.score}</b>점</p>}
        <p className="result__label">받은 아이템</p>
        <div className="result__items">
          {DATA.slots.map((s, i) => <ItemCard key={s} id={items[s]} small delay={150 + i * 120} />)}
        </div>
        <div className="dice-box">
          <div className="dice" role="img" aria-label={rolled ? `주사위 ${rolled}` : '주사위'}>
            <img src={diceImg(rolled)} alt="" width="56" height="56" />
          </div>
          <p>미션을 클리어해서 주사위를 받았어요!<br />굴려 주세요</p>
        </div>
        <button className="btn btn--secondary dice-btn" onClick={roll} disabled={phase !== 'idle'}>
          {showSpecials ? `주사위 굴리기 · ${rolled}${NUM_JOSA[rolled]} 나왔어요` : '주사위 굴리기'}
        </button>
        {showSpecials && (
          <div>
            <p className="result__label result__label--special">✦ 특별 아이템 {rolled}개</p>
            <div className="result__specials">
              {specials.map((id, i) => <ItemCard key={id} id={id} small delay={i * 120} />)}
            </div>
          </div>
        )}
        <div className="result__spacer" />
        <button className="btn btn--primary" ref={goRef} onClick={() => go('decorate')} disabled={!showSpecials}>말랑이 꾸미러 가기</button>
      </div>

      {/* 주사위 굴리기 화면: 뒤가 어둡게 흐려지고 가운데 큰 주사위 */}
      {(phase === 'rolling' || phase === 'landed') && (
        <div className="dice-stage" role="dialog" aria-modal="true" aria-label="주사위 굴리기" tabIndex={-1} ref={stageRef}>
          <div className={'dice-stage__dice' + (phase === 'rolling' ? ' is-rolling' : ' is-landed')}>
            <img src={diceImg(face)} alt="" />
          </div>
          <p className="dice-stage__text" aria-live="polite">
            {phase === 'rolling' ? '데굴데굴…' : <><b>{rolled}{NUM_JOSA[rolled]} 나왔어요!</b><br />특별 아이템 {rolled}개를 받았어요</>}
          </p>
          {phase === 'landed' && (
            <button className="btn btn--primary dice-stage__ok" ref={okRef} onClick={() => setPhase('done')}>확인</button>
          )}
        </div>
      )}
    </View>
  );
}

/* 화나요·좋아요: 말랑이 뒤를 효과 이미지가 둥글게 둘러쌈 */
function GameHero({ mood }) {
  return (
    <div className="result__hero">
      <img className="result__burst" src={asset(`P02/result_burst_${mood}.webp`)} alt="" aria-hidden="true" />
      <img className="result__mallang" src={mallangTrimImg(mood)} alt={`${DATA.moods[mood].label} 말랑이`} />
    </div>
  );
}

/* 슬퍼요: 효과 없이 말풍선으로 위로 두 줄 */
function SadHero() {
  const { state } = useApp();
  const [comfort, cheer] = sadComfort(state.answers);
  return (
    <div className="result__sad-hero">
      <img src={mallangTrimImg('sad')} alt="슬픈 파란 말랑이" />
      <div className="bubble">{comfort}<br />{cheer}</div>
    </div>
  );
}
