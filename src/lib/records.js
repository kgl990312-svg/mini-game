/* P04 기분 기록 — 이 기기에만 저장 (이미지 대신 입은 아이템만 저장) */
const KEY = 'gibunmallang-records';

function save(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* 저장 공간이 없으면 기록만 건너뜀 */ }
}

export const Records = {
  all() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; }
  },
  add(rec) {
    const list = this.all(); list.push(rec); save(list);
  },
  /* 기분 정리하기: 저장 시각(ts)으로 기록 하나를 지움 */
  remove(ts) {
    save(this.all().filter((r) => r.ts !== ts));
  }
};
