/* P04 ④ 기분 기록 — 이 기기에만 저장된 기록을 날짜별로 보여 줌. "기분 정리하기"로 기록을 하나씩 지울 수 있음 */
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../AppContext.js';
import { Records } from '../lib/records.js';
import { DATA, afterText, mallangTrimImg } from '../data/data.js';
import View from '../components/View.jsx';
import TopBar from '../components/TopBar.jsx';
import LayeredMallang from '../components/LayeredMallang.jsx';

const pad = (n) => String(n).padStart(2, '0');
const LEAVE_MS = 250;   /* 카드가 사라지는 시간 (CSS record-leave와 맞춤) */
const UNDO_MS = 4000;   /* 되돌리기 알림이 떠 있는 시간 */

/* 날짜별 목록: 최신 날짜가 위, 같은 날짜 안에서는 시간순 */
function groupByDay(list) {
  const days = {};
  list.forEach((r) => {
    const d = new Date(r.ts);
    const k = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    (days[k] = days[k] || []).push(r);
  });
  return Object.keys(days).sort().reverse().map((k) => ({ key: k, records: days[k].sort((a, b) => a.ts - b.ts) }));
}

/* 최근 7일 기분 요약 (2026-12-14): 기분별 횟수 + 끝나고 기분이 좋아진 횟수 */
function weekSummary(list) {
  const from = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const week = list.filter((r) => r.ts >= from);
  const count = { angry: 0, happy: 0, sad: 0 };
  week.forEach((r) => { count[r.mood] += 1; });
  const better = week.filter((r) => r.after >= 1).length;
  return { total: week.length, count, better };
}

/* 기록 시간: 예) 오후 3:20 */
function timeLabel(d) {
  const h = d.getHours();
  return `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${pad(d.getMinutes())}`;
}

export default function RecordsView() {
  const { go } = useApp();
  const [list, setList] = useState(() => Records.all());
  const [tidying, setTidying] = useState(false);     /* 정리 모드: 카드마다 ✕ 버튼이 보임 */
  const [leaving, setLeaving] = useState(null);      /* 사라지는 중인 카드의 ts */
  const [undo, setUndo] = useState(null);            /* 방금 정리한 기록 (되돌리기용) */
  const undoTimer = useRef(0);
  const days = useMemo(() => groupByDay(list), [list]);
  const week = useMemo(() => weekSummary(list), [list]);

  useEffect(() => () => clearTimeout(undoTimer.current), []);

  /* 기록이 다 없어지면 정리 모드도 끝냄 */
  useEffect(() => { if (list.length === 0) setTidying(false); }, [list.length]);

  const tidy = (rec) => {
    if (leaving) return;
    setLeaving(rec.ts);
    setTimeout(() => {
      Records.remove(rec.ts);
      setList(Records.all());
      setLeaving(null);
      setUndo(rec);
      clearTimeout(undoTimer.current);
      undoTimer.current = setTimeout(() => setUndo(null), UNDO_MS);
    }, LEAVE_MS);
  };

  const restore = () => {
    if (!undo) return;
    clearTimeout(undoTimer.current);
    Records.add(undo);
    setList(Records.all());
    setUndo(null);
  };

  return (
    <View name="records" tone="cream" label="기분 기록">
      <TopBar />
      <div className="records">
        {days.length === 0 ? (
          <div className="empty">
            <div className="empty__mallangs">
              <img src={mallangTrimImg('angry')} alt="화난 말랑이" width="80" />
              <img src={mallangTrimImg('happy')} alt="웃는 말랑이" width="98" />
              <img src={mallangTrimImg('sad')} alt="슬픈 말랑이" width="80" />
            </div>
            <p className="empty__text">아직 기록이 없어요.<br />오늘 기분을 골라 말랑이를 꾸며보세요</p>
            <button className="btn btn--secondary" onClick={() => go('home')}>처음으로</button>
          </div>
        ) : (
          <>
            {/* 위쪽을 한 덩어리로 (2026-12-14, 이전: 요약 상자 · '이 기기에만 저장돼요' · [기분 정리하기]가 세 층으로 쌓임) */}
            <div className="records__summary">
              <div className="records__summary-head">
                <p className="records__summary-title">최근 7일 기분</p>
                <button
                  className={'records__tidy' + (tidying ? ' is-on' : '')}
                  aria-pressed={tidying}
                  onClick={() => setTidying((t) => !t)}
                >
                  {tidying ? '다 했어요' : '기분 정리하기'}
                </button>
              </div>
              {week.total === 0 ? (
                <p className="records__summary-line">최근 7일 동안 기록이 없어요</p>
              ) : (
                <>
                  <p className="records__summary-line">
                    {['angry', 'happy', 'sad'].map((m, i) => (
                      <Fragment key={m}>{i > 0 && ' · '}{DATA.moods[m].label} <b>{week.count[m]}</b></Fragment>
                    ))}
                  </p>
                  <p className="records__summary-line">놀고 나서 기분이 좋아졌어요 <b>{week.better}번</b></p>
                </>
              )}
              <p className="records__note">이 기기에만 저장돼요</p>
            </div>
            <div className="records__scroll">
              {days.map(({ key, records }) => {
                const [, m, d] = key.split('-').map(Number);
                return (
                  <Fragment key={key}>
                    <h2 className="records__day">{m}월 {d}일</h2>
                    <div className="records__grid">
                      {records.map((r) => {
                        const label = DATA.moods[r.mood].label, date = new Date(r.ts);
                        return (
                          <div key={r.ts} className={'record' + (leaving === r.ts ? ' is-leaving' : '')}>
                            {tidying && (
                              <button
                                className="record__remove"
                                aria-label={`${m}월 ${d}일 ${timeLabel(date)} ${label} 기록 정리하기`}
                                onClick={() => tidy(r)}
                              >
                                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>
                              </button>
                            )}
                            <LayeredMallang mood={r.mood} worn={r.worn} width={100} alt={`${label} 날 꾸민 말랑이`} />
                            <span className={`chip chip--${r.mood}`}>{label}</span>
                            <time className="record__time" dateTime={date.toISOString()}>{timeLabel(date)}</time>
                            {r.after !== undefined && <span className="record__after">{afterText(r.mood).short[r.after]}</span>}
                          </div>
                        );
                      })}
                    </div>
                  </Fragment>
                );
              })}
            </div>
            <button className="btn btn--secondary records__home" onClick={() => go('home')}>처음으로</button>
          </>
        )}
      </div>
      <div className="records__toast-area" role="status" aria-live="polite">
        {undo && (
          <div className="records__toast">
            <span>기분 하나를 정리했어요</span>
            <button className="records__undo" onClick={restore}>되돌리기</button>
          </div>
        )}
      </div>
    </View>
  );
}
