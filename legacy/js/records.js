/* P04 기분 기록 — 이 기기에만 저장 (이미지 대신 입은 아이템만 저장) */
const Records = {
  key: 'gibunmallang-records',
  all() {
    try { return JSON.parse(localStorage.getItem(this.key)) || []; } catch (e) { return []; }
  },
  add(rec) {
    const list = this.all(); list.push(rec);
    try { localStorage.setItem(this.key, JSON.stringify(list)); } catch (e) { /* 저장 공간이 없으면 기록만 건너뜀 */ }
  }
};

App.hooks.records = {
  enter() {
    const box = document.getElementById('records');
    const list = Records.all();
    if (!list.length) {
      box.innerHTML = `<div class="empty">
        <div class="empty__mallangs">
          <img src="src/assets/common/mallang-trim/mallang_angry.png" alt="화난 말랑이" width="80">
          <img src="src/assets/common/mallang-trim/mallang_happy.png" alt="웃는 말랑이" width="98">
          <img src="src/assets/common/mallang-trim/mallang_sad.png" alt="슬픈 말랑이" width="80">
        </div>
        <p class="empty__text">아직 기록이 없어요.<br>오늘 기분을 골라 말랑이를 꾸며보세요</p>
        <button class="btn btn--secondary" data-go="home">처음으로</button>
      </div>`;
      return;
    }
    /* 날짜별 목록: 최신 날짜가 위, 같은 날짜 안에서는 시간순 */
    const days = {};
    list.forEach((r) => {
      const d = new Date(r.ts);
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      (days[k] = days[k] || []).push(r);
    });
    const keys = Object.keys(days).sort().reverse();
    box.innerHTML = `<div class="records__scroll">
        <p class="records__note">이 기기에만 저장돼요</p>
        ${keys.map((k) => {
          const [, m, d] = k.split('-').map(Number);
          return `<h2 class="records__day">${m}월 ${d}일</h2><div class="records__grid" data-day="${k}"></div>`;
        }).join('')}
      </div>
      <button class="btn btn--secondary records__home" data-go="home">처음으로</button>`;
    keys.forEach((k) => {
      const grid = box.querySelector(`[data-day="${k}"]`);
      days[k].sort((a, b) => a.ts - b.ts).forEach((r) => {
        const card = document.createElement('div');
        card.className = 'record';
        const label = DATA.moods[r.mood].label;
        card.appendChild(layeredMallang(r.mood, r.worn, 100, `${label} 날 꾸민 말랑이`));
        const chip = document.createElement('span');
        chip.className = `chip chip--${r.mood}`; chip.textContent = label;
        card.appendChild(chip);
        /* 기록 시간: 기분 표시 아래 작게 (예: 오후 3:20) */
        const d = new Date(r.ts), h = d.getHours();
        const time = document.createElement('time');
        time.className = 'record__time'; time.dateTime = d.toISOString();
        time.textContent = `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`;
        card.appendChild(time);
        grid.appendChild(card);
      });
    });
  }
};
