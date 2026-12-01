/* P04 ④ 기분 기록 — 이 기기에만 저장된 기록을 날짜별로 보여 줌 */
import { Fragment, useMemo } from 'react';
import { useApp } from '../AppContext.js';
import { Records } from '../lib/records.js';
import { DATA, mallangTrimImg } from '../data/data.js';
import View from '../components/View.jsx';
import TopBar from '../components/TopBar.jsx';
import LayeredMallang from '../components/LayeredMallang.jsx';

const pad = (n) => String(n).padStart(2, '0');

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

/* 기록 시간: 예) 오후 3:20 */
function timeLabel(d) {
  const h = d.getHours();
  return `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${pad(d.getMinutes())}`;
}

export default function RecordsView() {
  const { go } = useApp();
  const days = useMemo(() => groupByDay(Records.all()), []);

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
            <div className="records__scroll">
              <p className="records__note">이 기기에만 저장돼요</p>
              {days.map(({ key, records }) => {
                const [, m, d] = key.split('-').map(Number);
                return (
                  <Fragment key={key}>
                    <h2 className="records__day">{m}월 {d}일</h2>
                    <div className="records__grid">
                      {records.map((r) => {
                        const label = DATA.moods[r.mood].label, date = new Date(r.ts);
                        return (
                          <div key={r.ts} className="record">
                            <LayeredMallang mood={r.mood} worn={r.worn} width={100} alt={`${label} 날 꾸민 말랑이`} />
                            <span className={`chip chip--${r.mood}`}>{label}</span>
                            <time className="record__time" dateTime={date.toISOString()}>{timeLabel(date)}</time>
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
    </View>
  );
}
