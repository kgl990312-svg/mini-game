/* P02-S03 슬퍼요 질문 4개 (2026-12-01 규칙 변경, 이전: 고민 하나 고르기)
   질문에 답할 때마다 아이템 1개 (상의 → 하의 → 신발 → 액세서리). 2번 질문은 1번 답에 따라 바뀜.
   4개를 다 답하면 쪽지 날려 보내기로 이동 */
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../AppContext.js';
import { Sound } from '../lib/sound.js';
import { DATA, Item, randomItem, sadQuestion } from '../data/data.js';
import View from '../components/View.jsx';
import TopBar from '../components/TopBar.jsx';

const TOAST_MS = 1100;   /* 아이템 획득 알림을 보여 주는 시간 */

/* 받침이 있으면 '을', 없으면 '를' (상의를 / 신발을) */
const eulReul = (word) => ((word.charCodeAt(word.length - 1) - 0xac00) % 28 ? '을' : '를');

export default function WorryView() {
  const { setState, go, paused } = useApp();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [toast, setToast] = useState(null);   /* 방금 받은 아이템 id */
  const titleRef = useRef(null);
  const timer = useRef(0);
  const next = useRef(null);       /* 알림이 끝난 뒤 할 일 */
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => () => clearTimeout(timer.current), []);

  /* 나가기 확인 창이 떠 있는 동안엔 다음 질문으로 넘어가지 않고 기다림 */
  useEffect(() => {
    if (!paused && next.current && !timer.current) { const run = next.current; next.current = null; run(); }
  }, [paused]);

  /* 다음 질문으로 넘어가면 질문 제목으로 초점을 옮겨 스크린리더가 새 질문을 읽게 함 */
  useEffect(() => { if (step > 0) titleRef.current?.focus(); }, [step]);

  const q = sadQuestion(step, answers);
  const slot = DATA.slots[step];

  const answer = (i) => {
    if (toast) return;
    const value = step === 0 ? DATA.sad.q1.options[i].id : i;
    const nextAnswers = [...answers, value];
    const id = randomItem('sad', slot);
    setAnswers(nextAnswers);
    setState((s) => ({ ...s, answers: nextAnswers, items: { ...s.items, [slot]: id }, worn: { ...s.worn, [slot]: id } }));
    setToast(id);
    Sound.play('get');
    next.current = () => {
      setToast(null);
      if (step < 3) setStep(step + 1);
      else go('note');
    };
    timer.current = setTimeout(() => {
      timer.current = 0;
      if (pausedRef.current) return;   /* 확인 창이 닫히면 위의 useEffect가 이어서 실행 */
      const run = next.current; next.current = null; run();
    }, TOAST_MS);
  };

  return (
    <View name="worry" tone="mood" label="마음 질문">
      <TopBar exit>
        {/* 진행 표시: 답한 질문 수 = 받은 아이템 수 */}
        <div className="game-progress" role="img" data-mood="sad" aria-label={`질문 4개 중 ${answers.length}개 답함`}>
          {DATA.slots.map((s, i) => (
            <span key={s} className="game-progress__seg"><span className="game-progress__fill" style={{ width: i < answers.length ? '100%' : 0 }} /></span>
          ))}
        </div>
      </TopBar>
      <div className="worry">
        <div className="worry__main">
          <p className="worry__step">{step + 1} / 4 · 답하면 {DATA.slotLabel[slot]}{eulReul(DATA.slotLabel[slot])} 받아요</p>
          <h1 className="title title--25" ref={titleRef} tabIndex={-1} key={step}>{q.text}</h1>
          <div className="worry__list" key={'list' + step}>
            {q.options.map((text, i) => (
              <button key={text} className="worry-btn" onClick={() => answer(i)}>{text}</button>
            ))}
          </div>
        </div>
        <p className="worry__counsel">혼자 힘들 땐 이야기해도 괜찮아요<br />청소년상담 1388 (문자·카톡 가능) · 정신건강 위기상담 1577-0199 (24시간)</p>
      </div>
      {toast && (
        <div className="toast" role="status">
          <img src={Item.icon(toast)} alt="" />
          <div className="toast__text"><span className="toast__title">{DATA.slotLabel[Item.slot(toast)]} 획득!</span></div>
        </div>
      )}
    </View>
  );
}
