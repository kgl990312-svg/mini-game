/* P03 ③ 꾸미기 — 칸 선택, 입기·벗기기, 저장 */
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../AppContext.js';
import { Sound } from '../lib/sound.js';
import { Records } from '../lib/records.js';
import { downloadPNG } from '../lib/download.js';
import { DATA, Item, restartClass } from '../data/data.js';
import View from '../components/View.jsx';
import TopBar from '../components/TopBar.jsx';
import LayeredMallang from '../components/LayeredMallang.jsx';
import { CheckIcon } from '../components/Icons.jsx';

export default function DecorateView() {
  const { state, setState, go, setPopup } = useApp();
  const { mood, items, specials, worn } = state;
  const [slot, setSlot] = useState('top');              /* 처음 선택된 칸은 상의 */
  const [dress, setDress] = useState({ key: 0, on: false });   /* 입힐 때 말랑이 '쏙' 효과 */
  const saveTimer = useRef(0);

  useEffect(() => () => clearTimeout(saveTimer.current), []);

  const chooseSlot = (s) => { setSlot(s); setDress((d) => ({ key: d.key, on: false })); };

  const toggleItem = (id) => {
    const next = worn[slot] === id ? null : id;   /* 다시 누르면 벗겨짐 */
    setState((s) => ({ ...s, worn: { ...s.worn, [slot]: next } }));
    if (next) { setDress((d) => ({ key: d.key + 1, on: true })); Sound.play('dress'); }
    else setDress((d) => ({ key: d.key, on: false }));
  };

  /* 저장: PNG 다운로드 + 이 기기(localStorage)에 기록 */
  const save = (e) => {
    restartClass(e.currentTarget, 'is-sparkle');
    const snapshot = { ...worn };
    Records.add({ ts: Date.now(), mood, worn: snapshot });
    downloadPNG(mood, snapshot);
    saveTimer.current = setTimeout(() => {
      Sound.play('save');
      setPopup({
        kind: 'custom',
        cardClass: 'popup__card--saved',
        focusSelector: '[data-popup="records"]',
        content: (
          <>
            <div id="saved-mallang"><LayeredMallang mood={mood} worn={snapshot} width={120} alt="저장한 말랑이" /></div>
            <p className="popup__saved-title" id="popup-text">저장 완료</p>
            <div className="popup__stack">
              <button className="btn btn--primary btn--popup" data-popup="records" onClick={() => go('records')}>기분 기록 보기</button>
              <button className="btn btn--secondary btn--popup" data-popup="home" onClick={() => go('home')}>처음으로</button>
            </div>
          </>
        )
      });
    }, 350);
  };

  const ids = [items[slot], ...specials.filter((id) => Item.slot(id) === slot)];

  return (
    <View name="decorate" tone="cream" label="꾸미기">
      <TopBar exit />
      <div className="decorate">
        <div className="decorate__stage">
          <span className="decorate__circle" aria-hidden="true" />
          <div id="decorate-mallang">
            <LayeredMallang key={dress.key} mood={mood} worn={worn} width={270} alt="꾸미고 있는 말랑이" className={dress.on ? 'is-dress' : ''} />
          </div>
        </div>
        <div className="tabs" role="group" aria-label="칸 선택">
          {DATA.slots.map((s) => (
            <button key={s} className="tab" aria-pressed={s === slot} onClick={() => chooseSlot(s)}>{DATA.slotLabel[s]}</button>
          ))}
        </div>
        <div className="decorate__list">
          {ids.map((id) => {
            const isWorn = worn[slot] === id, sp = Item.isSpecial(id);
            return (
              <button key={id} className={'list-card' + (sp ? ' list-card--special' : '')} aria-pressed={isWorn} onClick={() => toggleItem(id)}>
                {isWorn && <span className="list-card__check"><CheckIcon /></span>}
                {sp && <span className="list-card__star" aria-hidden="true">✦</span>}
                <img src={Item.icon(id)} alt="" />{Item.name(id)}{sp && <span className="sr-only"> (특별 아이템)</span>}
              </button>
            );
          })}
        </div>
        <button className="btn btn--primary decorate__save" onClick={save}>저장</button>
      </div>
    </View>
  );
}
