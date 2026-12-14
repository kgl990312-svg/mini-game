/* P03 ③ 꾸미기 — 칸 선택, 입기·벗기기, 다시 뽑기(주사위로 받은 횟수), 저장 */
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../AppContext.js';
import { Sound } from '../lib/sound.js';
import { Records } from '../lib/records.js';
import { asset } from '../lib/assets.js';
import { DATA, Item, afterText, drawReroll, josa, rerollLeft, restartClass } from '../data/data.js';
import View from '../components/View.jsx';
import TopBar from '../components/TopBar.jsx';
import LayeredMallang from '../components/LayeredMallang.jsx';
import { CheckIcon } from '../components/Icons.jsx';

export default function DecorateView() {
  const { state, setState, go, setPopup } = useApp();
  const { mood, items, extras, rerolls, worn } = state;
  const [slot, setSlot] = useState('top');              /* 처음 선택된 칸은 상의 */
  const [dress, setDress] = useState({ key: 0, on: false });   /* 입힐 때 말랑이 '쏙' 효과 */
  const [news, setNews] = useState('');   /* 다시 뽑기 결과 안내 (화면 + 화면 낭독기) */
  const [fresh, setFresh] = useState(null);   /* 방금 뽑은 아이템 (나타나는 효과) */
  const [pop, setPop] = useState(null);       /* 특별 아이템 축하 알림 { id, key } — 1.6초 뒤 사라짐 */
  const saveTimer = useRef(0);
  const saving = useRef(false);   /* 저장을 두 번 눌러도 기록은 한 번만 */
  const popTimer = useRef(0);
  /* 마지막으로 저장한 모습 (2026-12-14): 옷을 안 바꿨으면 [저장]이 '저장했어요'로 바뀌고 눌리지 않음 — 같은 모습이 두 번 기록되지 않게 */
  const [savedLook, setSavedLook] = useState(null);
  const lookOf = (w) => DATA.slots.map((s) => w[s] || '').join('|');
  const isSaved = savedLook === lookOf(worn);

  useEffect(() => () => { clearTimeout(saveTimer.current); clearTimeout(popTimer.current); }, []);

  const chooseSlot = (s) => { setSlot(s); setNews(''); setDress((d) => ({ key: d.key, on: false })); };

  const ids = [items[slot], ...(extras[slot] || [])];
  const left = rerollLeft(mood, slot, ids);   /* 이 칸에서 더 뽑을 수 있는 아이템 수 */

  /* 다시 뽑기: 이 칸에서 아직 안 받은 아이템 하나를 목록에 추가하고 바로 입힘 (원래 아이템은 그대로 남음) */
  const reroll = () => {
    if (rerolls <= 0 || left === 0) return;
    const id = drawReroll(mood, slot, ids);
    if (!id) return;
    setState((s) => ({
      ...s,
      rerolls: s.rerolls - 1,
      extras: { ...s.extras, [slot]: [...(s.extras[slot] || []), id] },
      worn: { ...s.worn, [slot]: id }
    }));
    setFresh(id);
    setDress((d) => ({ key: d.key + 1, on: true }));
    Sound.play(Item.isSpecial(id) ? 'save' : 'dress');   /* 특별 아이템은 반짝이는 소리 */
    if (Item.isSpecial(id)) {
      clearTimeout(popTimer.current);
      setPop((p) => ({ id, key: (p?.key || 0) + 1 }));
      popTimer.current = setTimeout(() => setPop(null), 1600);
    }
    const name = Item.name(id), ga = josa(name, '이', '가');
    setNews(Item.isSpecial(id) ? `✦ 특별 아이템 '${name}'${ga} 나왔어요!` : `'${name}'${ga} 나왔어요`);
  };

  const toggleItem = (id) => {
    const next = worn[slot] === id ? null : id;   /* 다시 누르면 벗겨짐 */
    setState((s) => ({ ...s, worn: { ...s.worn, [slot]: next } }));
    if (next) { setDress((d) => ({ key: d.key + 1, on: true })); Sound.play('dress'); }
    else setDress((d) => ({ key: d.key, on: false }));
  };

  /* 저장: [저장] → '지금 기분' 질문 → 답을 고르면 기분 기록에 남기고 저장 완료 팝업
     (2026-12-14 변경: 사진첩 다운로드 없이 기분 기록에만 저장, 저장 전에 지금 기분을 물음) */
  const save = (e) => {
    if (saving.current || isSaved) return;
    saving.current = true;
    restartClass(e.currentTarget, 'is-sparkle');
    const snapshot = { ...worn };
    saveTimer.current = setTimeout(() => {
      saving.current = false;   /* 팝업이 버튼을 가리므로 여기서 풀어 둠 (팝업을 닫고 다시 저장할 수 있게) */
      setPopup({
        kind: 'custom',
        cardClass: 'popup__card--saved',
        focusSelector: '[data-popup="after-0"]',
        content: <AfterPopup mood={mood} onChoose={(after) => finish(snapshot, after)} />
      });
    }, 350);
  };

  const finish = (snapshot, after) => {
    Records.add({ ts: Date.now(), mood, worn: snapshot, after });
    setSavedLook(lookOf(snapshot));
    Sound.play('save');
    setPopup({
      kind: 'custom',
      cardClass: 'popup__card--saved',
      focusSelector: '[data-popup="records"]',
      content: <SavedPopup mood={mood} worn={snapshot} go={go} />
    });
  };

  return (
    <View name="decorate" tone="cream" label="꾸미기">
      <TopBar exit />
      <div className="decorate">
        <div className="decorate__stage">
          <span className="decorate__circle" aria-hidden="true" />
          {/* 특별 아이템이 나오면 말랑이 위에 반짝 알림 (흐름을 막지 않고 1.6초 뒤 사라짐). 화면 낭독기는 아래 안내 문구로 읽음 */}
          {pop && (
            <div className="special-pop" key={pop.key} aria-hidden="true">
              <span className="special-pop__title">✦ 특별 아이템! ✦</span>
              <span className="special-pop__item"><img src={Item.icon(pop.id)} alt="" />{Item.name(pop.id)}</span>
            </div>
          )}
          <div id="decorate-mallang">
            <LayeredMallang key={dress.key} mood={mood} worn={worn} width={270} alt="꾸미고 있는 말랑이" className={dress.on ? 'is-dress' : ''} />
          </div>
        </div>
        <div className="tabs" role="group" aria-label="칸 선택">
          {DATA.slots.map((s) => (
            <button key={s} className="tab" aria-pressed={s === slot} onClick={() => chooseSlot(s)}>{DATA.slotLabel[s]}</button>
          ))}
        </div>
        {/* 다시 뽑기 결과는 화면 낭독기만 읽음 (화면에는 새 아이템이 바로 입혀지고, 특별 아이템은 위 알림으로 보임) */}
        <p className="sr-only" aria-live="polite">{news}</p>
        <div className="decorate__list">
          {ids.map((id) => {
            const isWorn = worn[slot] === id, sp = Item.isSpecial(id);
            return (
              <button key={id} className={'list-card' + (sp ? ' list-card--special' : '') + (id === fresh ? ' is-fresh' : '')} aria-pressed={isWorn} onClick={() => toggleItem(id)}>
                {isWorn && <span className="list-card__check"><CheckIcon /></span>}
                {sp && <span className="list-card__star" aria-hidden="true">✦</span>}
                <img src={Item.icon(id)} alt="" />{Item.name(id)}{sp && <span className="sr-only"> (특별 아이템)</span>}
              </button>
            );
          })}
          {/* 다시 뽑기: 아이템 목록 끝에 카드 하나로 (2026-12-14, 이전: 탭 아래 가로로 긴 버튼 + 커졌다 작아지는 효과 + 안내 문구)
              남은 횟수가 없거나 더 뽑을 아이템이 없으면 카드를 숨김 */}
          {rerolls > 0 && left > 0 && (
            <button className="list-card list-card--reroll" onClick={reroll}>
              <img className="list-card__dice" src={asset('P02/dice_3.webp')} alt="" />
              다시 뽑기
              <span className="list-card__left">남은 {rerolls}번</span>
            </button>
          )}
        </div>
        <button className="btn btn--primary decorate__save" onClick={save} disabled={isSaved}>{isSaved ? '저장했어요' : '저장'}</button>
      </div>
    </View>
  );
}

/* 저장 전 '지금 기분' 질문 (2026-12-14) */
function AfterPopup({ mood, onChoose }) {
  return (
    <>
      <p className="popup__saved-title" id="popup-text">{DATA.after.question[mood]}</p>
      <div className="popup__stack">
        {afterText(mood).options.map((text, i) => (
          <button key={i} className="btn btn--secondary btn--popup" data-popup={'after-' + i} onClick={() => onChoose(i)}>{text}</button>
        ))}
      </div>
    </>
  );
}

/* P03-S02 저장 완료 팝업 — 기분 기록에만 저장 (휴대폰 사진첩에는 저장하지 않음, 2026-12-14) */
function SavedPopup({ mood, worn, go }) {
  return (
    <>
      <div id="saved-mallang"><LayeredMallang mood={mood} worn={worn} width={120} alt="저장한 말랑이" /></div>
      <p className="popup__saved-title" id="popup-text">저장 완료</p>
      <p className="popup__note">기분 기록에 저장했어요</p>
      <div className="popup__stack">
        <button className="btn btn--primary btn--popup" data-popup="records" onClick={() => go('records')}>기분 기록 보기</button>
        <button className="btn btn--secondary btn--popup" data-popup="home" onClick={() => go('home')}>처음으로</button>
      </div>
    </>
  );
}
