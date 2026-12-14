/* P02-S05 결과 — 세 기분 공통 (2026-12-01 변경)
   받은 아이템 4개 → 주사위 안내 팝업이 바로 뜨고 그 안에서 굴림 → 나온 수(1~3)만큼 꾸미기에서 '다시 뽑기'
   (2026-12-02 변경, 이전: 결과 화면의 안내 박스 + [주사위 굴리기] 버튼을 눌러야 굴림)
   (2026-12-01 변경, 이전: 나온 수만큼 특별 아이템. 특별 아이템은 이제 다시 뽑기에서 30% 확률로 나옴) */
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../AppContext.js';
import { asset } from '../lib/assets.js';
import { Sound } from '../lib/sound.js';
import { DATA, mallangTrimImg, sadComfort } from '../data/data.js';
import View from '../components/View.jsx';
import TopBar from '../components/TopBar.jsx';
import ItemCard from '../components/ItemCard.jsx';

/* 주사위: 0은 굴리기 전(눈 없음), 1~3은 나온 수 */
const diceImg = (n) => asset(`P02/dice_${n}.webp`);
const NUM_JOSA = { 1: '이', 2: '가', 3: '이' };   /* 1이 / 2가 / 3이 나왔어요 */
const INTRO_DELAY = 900;   /* 받은 아이템 카드가 다 나타난 뒤 안내 팝업이 뜸 */
[0, 1, 2, 3].forEach((n) => { new Image().src = diceImg(n); });

export default function ResultView() {
  const { state, setState, go } = useApp();
  const { mood, items } = state;
  /* 콤보 미션 (슬퍼요는 게임이 없어 미션 없음): 성공 주사위 2~3, 실패 주사위 없이 다시 뽑기 1번, 슬퍼요 주사위 1~3 */
  const mission = mood === 'sad' ? null : state.bestCombo >= DATA.game.missionCombo;
  const [face, setFace] = useState(0);
  const [phase, setPhase] = useState('wait');   /* wait 팝업 뜨기 전 → intro 안내 팝업 → rolling 굴러가는 중 → landed 멈춤(결과 보여 줌) → done 확인 누름 */
  const [rolled, setRolled] = useState(0);      /* 나온 수 (0 = 아직 안 굴림) */
  const timers = useRef({ spin: 0, done: 0, intro: 0 });
  const boxRef = useRef(null);
  const okRef = useRef(null);
  const stageRef = useRef(null);
  const goRef = useRef(null);
  const rollRef = useRef(null);

  useEffect(() => {
    const t = timers.current;
    /* 콤보 미션 실패: 주사위 없이 다시 뽑기 1번만 주고 바로 결과 (2026-12-14, 이전: 항상 1이 나오는 '응원 주사위'를 굴림) */
    if (mission === false) {
      t.intro = setTimeout(() => {
        setRolled(1); setState((s) => ({ ...s, rerolls: 1 })); setPhase('done');
      }, INTRO_DELAY);
    } else {
      t.intro = setTimeout(() => setPhase('intro'), INTRO_DELAY);
    }
    return () => { clearInterval(t.spin); clearTimeout(t.done); clearTimeout(t.intro); };
  }, []);

  /* 주사위 화면이 떠 있는 동안 뒤쪽 화면은 누르거나 Tab으로 갈 수 없게 (inert)
     안내 팝업에선 [주사위 굴리기], 굴러가는 동안엔 주사위 화면, 멈추면 [확인] 버튼에 초점 */
  const stageOpen = phase === 'intro' || phase === 'rolling' || phase === 'landed';
  useEffect(() => {
    const open = stageOpen;
    const box = boxRef.current;
    [box, box?.parentElement.querySelector('.topbar')].forEach((el) => { if (el) el.inert = open; });
    if (phase === 'intro') rollRef.current?.focus();
    if (phase === 'rolling') stageRef.current?.focus();
    if (phase === 'landed') okRef.current?.focus();
  }, [phase, stageOpen]);

  /* 확인을 누르면: 작은 화면에선 특별 아이템과 꾸미기 버튼이 보이게 아래로 스크롤, 초점은 꾸미기 버튼으로 */
  useEffect(() => {
    if (phase !== 'done') return;
    const box = boxRef.current;
    if (box && box.scrollHeight > box.clientHeight) {
      box.scrollTo({ top: box.scrollHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    goRef.current?.focus({ preventScroll: true });
  }, [phase]);

  /* 굴리기: 안내 팝업의 주사위가 그 자리에서 1.2초 굴러감 */
  const roll = () => {
    if (phase !== 'intro') return;
    const n = mission === null ? 1 + Math.floor(Math.random() * 3) : 2 + Math.floor(Math.random() * 2);
    let k = 0;
    setPhase('rolling');
    Sound.play('dice');
    timers.current.spin = setInterval(() => { setFace(1 + (k++ % 3)); }, 90);
    timers.current.done = setTimeout(() => {
      clearInterval(timers.current.spin);
      setFace(n); setRolled(n); setPhase('landed');
      setState((s) => ({ ...s, rerolls: n }));
    }, 1200);
  };

  const showReroll = phase === 'done';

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
        {showReroll && (
          <p className="result__reroll">{mission === false
            ? <>콤보 미션은 아쉽게 놓쳤어요<br />다시 뽑기는 <b>1번</b> 할 수 있어요</>
            : <>다시 뽑기 <b>{rolled}번</b>을 받았어요</>}</p>
        )}
        <div className="result__spacer" />
        <button className="btn btn--primary" ref={goRef} onClick={() => go('decorate')} disabled={!showReroll}>말랑이 꾸미러 가기</button>
      </div>

      {/* 주사위 안내 팝업: 뒤가 어둡게 흐려지고 가운데 큰 주사위 → [주사위 굴리기]를 누르면 그 자리에서 굴러감 */}
      {stageOpen && (
        <div className="dice-stage" role="dialog" aria-modal="true" aria-label="주사위 굴리기" tabIndex={-1} ref={stageRef}>
          <div className={'dice-stage__dice' + (phase === 'intro' ? ' is-intro' : phase === 'rolling' ? ' is-rolling' : ' is-landed')}>
            <img src={diceImg(face)} alt="" />
          </div>
          <p className="dice-stage__text" aria-live="polite">
            {phase === 'intro' ? (mood === 'sad'
              ? <>끝까지 답해 줘서 고마워요<br /><b className="dice-stage__lead">주사위 하나 줄게요</b></>
              : <><b className="dice-stage__lead">콤보 미션 성공!</b><br />주사위를 받았어요<br />굴린 수만큼 옷을 다시 뽑을 수 있어요</>)
              : phase === 'rolling' ? '데굴데굴…'
              : <><b>{rolled}{NUM_JOSA[rolled]} 나왔어요!</b><br />다시 뽑기 {rolled}번을 받았어요</>}
          </p>
          {phase === 'intro' && (
            <button className="btn btn--primary dice-stage__ok" ref={rollRef} onClick={roll}>주사위 굴리기</button>
          )}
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

/* 슬퍼요: 효과 없이 말풍선으로 위로 세 줄 */
function SadHero() {
  const { state } = useApp();
  const lines = sadComfort(state.answers);
  return (
    <div className="result__sad-hero">
      <img src={mallangTrimImg('sad')} alt="슬픈 파란 말랑이" />
      <div className="bubble">{lines.map((line, i) => <span key={i} className="bubble__line">{line}</span>)}</div>
    </div>
  );
}
