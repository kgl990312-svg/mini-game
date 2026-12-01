/* 기분말랑 — 화면 전환과 상태 */
const ICON = {
  exit: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"></path></svg>',
  soundOff: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5z"></path><path d="m22 9-6 6"></path><path d="m16 9 6 6"></path></svg>',
  soundOn: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5z"></path><path d="M15.5 8.5a5 5 0 0 1 0 7"></path><path d="M18.5 5.5a9 9 0 0 1 0 13"></path></svg>',
  check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>',
  finger: '<img class="guide__finger" src="src/assets/P02/guide_finger.png" alt="" aria-hidden="true" width="80" height="110">'
};
const MOOD_BG = { angry: 'var(--color-bg-angry)', happy: 'var(--color-bg-happy)', sad: 'var(--color-bg-sad)' };

const App = {
  screen: null,
  view: 'home',
  sound: false,
  state: null,
  hooks: {},           /* 각 화면 스크립트가 등록: { enter, pause, resume, leave } */

  init() {
    this.screen = document.getElementById('screen');
    document.querySelectorAll('[data-topbar]').forEach((bar) => {
      const exit = bar.dataset.topbar === 'exit'
        ? `<button class="btn-exit" data-action="exit">${ICON.exit}나가기</button>` : '';
      bar.innerHTML = exit + `<button class="btn-sound" data-action="sound" aria-pressed="false" aria-label="소리 켜기">${ICON.soundOff}</button>`;
    });
    this.screen.addEventListener('click', (e) => {
      const t = e.target.closest('[data-action],[data-mood],[data-go]');
      if (!t) return;
      if (t.dataset.action === 'exit') this.askExit();
      else if (t.dataset.action === 'sound') this.toggleSound();
      else if (t.dataset.mood) this.chooseMood(t.dataset.mood, t);
      else if (t.dataset.go) this.go(t.dataset.go);
    });
    this.go('home');
  },

  reset(mood) {
    this.state = { mood, worry: null, items: {}, specials: [], worn: {}, rolled: false };
    this.screen.dataset.currentMood = mood || '';
  },

  go(name) {
    const prev = this.hooks[this.view];
    if (prev && prev.leave) prev.leave();
    document.querySelectorAll('[data-view]').forEach((v) => { v.hidden = v.dataset.view !== name; });
    const el = document.querySelector(`[data-view="${name}"]`);
    el.classList.remove('is-entering'); void el.offsetWidth; el.classList.add('is-entering');
    this.view = name;
    this.closePopup();
    const hook = this.hooks[name];
    if (hook && hook.enter) hook.enter();
    /* 화면이 바뀌면 화면 자체로 초점을 옮겨 스크린리더가 새 화면을 읽게 함 (테두리는 표시하지 않음) */
    if (name !== 'home' || prev) { el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); }
  },

  chooseMood(mood, btn) {
    this.reset(mood);
    const next = mood === 'sad' ? 'worry' : 'guide';
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { this.go(next); return; }
    const r = btn.getBoundingClientRect(), s = this.screen.getBoundingClientRect();
    const dot = document.createElement('div');
    dot.className = 'spread';
    dot.style.background = MOOD_BG[mood];
    dot.style.left = (r.left - s.left + r.width / 2 - 20) + 'px';
    dot.style.top = (r.top - s.top + r.height / 2 - 20) + 'px';
    this.screen.appendChild(dot);
    setTimeout(() => { this.go(next); dot.remove(); }, 420);
  },

  toggleSound() {
    this.sound = !this.sound;
    if (this.sound) Sound.unlock();   /* 브라우저는 누른 순간에만 소리를 켤 수 있음 */
    document.querySelectorAll('.btn-sound').forEach((b) => {
      b.innerHTML = this.sound ? ICON.soundOn : ICON.soundOff;
      b.setAttribute('aria-pressed', String(this.sound));
      b.setAttribute('aria-label', this.sound ? '소리 끄기' : '소리 켜기');
      b.classList.remove('is-pop'); void b.offsetWidth; b.classList.add('is-pop');
    });
  },

  /* 나가기: 잃을 것이 있을 때만 확인 팝업 */
  askExit() {
    const texts = {
      game: '지금 나가면 아이템을 받을 수 없어요.<br>나갈까요?',
      result: '지금 나가면 받은 아이템이 사라져요.<br>나갈까요?',
      decorate: '지금 나가면 꾸민 말랑이가<br>저장되지 않아요. 나갈까요?'
    };
    const text = texts[this.view];
    if (!text) { this.go('home'); return; }
    const hook = this.hooks[this.view];
    if (hook && hook.pause) hook.pause();
    this.openPopup(`<p class="popup__text" id="popup-text">${text}</p>
      <div class="popup__actions">
        <button class="btn btn--secondary btn--popup" data-popup="leave">나가기</button>
        <button class="btn btn--primary btn--popup" data-popup="stay">계속하기</button>
      </div>`, (act) => {
      if (act === 'leave') this.go('home');
      else { this.closePopup(); if (hook && hook.resume) hook.resume(); }
    }, '[data-popup="stay"]');
  },

  openPopup(html, onAction, focusSel, cardClass) {
    const pop = document.getElementById('popup');
    const card = document.getElementById('popup-card');
    card.className = 'popup__card' + (cardClass ? ' ' + cardClass : '');
    card.innerHTML = html;
    pop.hidden = false;
    this._returnFocus = document.activeElement;
    card.onclick = (e) => { const b = e.target.closest('[data-popup]'); if (b) onAction(b.dataset.popup); };
    pop.onkeydown = (e) => {
      if (e.key === 'Escape') { const stay = card.querySelector('[data-popup="stay"]'); if (stay) stay.click(); }
      if (e.key === 'Tab') {   /* 팝업 안에서만 이동 */
        const f = card.querySelectorAll('button'); const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    const f = card.querySelector(focusSel || 'button'); if (f) f.focus();
  },

  closePopup() {
    const pop = document.getElementById('popup');
    if (pop.hidden) return;
    pop.hidden = true;
    if (this._returnFocus && document.contains(this._returnFocus)) this._returnFocus.focus();
  },

  /* 감정 아이템: 칸마다 3개 중 무작위 1개 */
  pickItem(slot) {
    const id = `${this.state.mood}_${slot}_${1 + Math.floor(Math.random() * 3)}`;
    this.state.items[slot] = id;
    this.state.worn[slot] = id;
    return id;
  },
  /* 특별 아이템: n개, 같은 것은 나오지 않음 */
  pickSpecials(n) {
    const all = [];
    DATA.slots.forEach((s) => { for (let i = 1; i <= 3; i++) all.push(`special_${s}_${i}`); });
    for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
    this.state.specials = all.slice(0, Math.max(1, Math.min(3, n)));
  }
};

/* 말랑이 + 아이템을 겹쳐 그림. 768 캔버스에서 가로 40~728, 세로 0~768을 보여 줌 */
function layeredMallang(mood, worn, width, alt) {
  const k = width / 688;
  const box = document.createElement('div');
  box.className = 'layered';
  box.style.width = width + 'px';
  box.style.height = Math.round(768 * k) + 'px';
  box.setAttribute('role', 'img');
  box.setAttribute('aria-label', alt || '꾸민 말랑이');
  const srcs = [`src/assets/common/mallang/mallang_${mood}.png`];
  DATA.layerOrder.forEach((s) => { if (worn[s]) srcs.push(Item.full(worn[s])); });
  srcs.forEach((src) => {
    const img = document.createElement('img');
    img.src = src; img.alt = '';
    img.style.width = Math.round(768 * k) + 'px';
    img.style.left = Math.round(-40 * k) + 'px';
    box.appendChild(img);
  });
  return box;
}

function itemCardHTML(id, small, delay) {
  const sp = Item.isSpecial(id);
  return `<div class="item-card${small ? ' item-card--sm' : ''}${sp ? ' item-card--special' : ''} is-appear" style="animation-delay:${delay || 0}ms">
    ${sp ? '<span class="item-card__star" aria-hidden="true">✦</span>' : ''}
    <div class="item-card__box"><img src="${Item.icon(id)}" alt=""></div>
    <span class="item-card__slot">${DATA.slotLabel[Item.slot(id)]}</span>
    <span class="item-card__name">${Item.name(id)}</span>
  </div>`;
}

/* ── P02-S01 안내 · 3·2·1 ── */
App.hooks.guide = {
  enter() {
    const mood = App.state.mood;
    document.getElementById('guide-title').innerHTML = DATA.moods[mood].guide;
    document.getElementById('guide-art').innerHTML = mood === 'angry'
      ? `<img class="guide__obj" src="src/assets/P02/trim/obj_angry_cloud.png" alt="빨간 구름 화 덩어리"><span class="guide__ring" aria-hidden="true"></span>${ICON.finger}`
      : `<img class="guide__obj guide__obj--happy" src="src/assets/P02/trim/obj_happy_sparkle.png" alt="반짝이"><span class="guide__ring" aria-hidden="true"></span>${ICON.finger}`;
    const count = document.getElementById('guide-count');
    let n = 3; count.textContent = n;
    this.timer = setInterval(() => {
      n -= 1;
      if (n === 0) { clearInterval(this.timer); App.go('game'); return; }
      count.textContent = n;
      count.classList.remove('is-tick'); void count.offsetWidth; count.classList.add('is-tick');
    }, 1000);
  },
  leave() { clearInterval(this.timer); }
};

/* ── P02-S02 게임 (화나요·좋아요 공통 진행) ── */
const Game = {
  run(mood) {
    this.mood = mood;
    this.area = document.getElementById('game-area');
    this.area.innerHTML = '';
    this.impl = mood === 'angry' ? GameAngry : GameHappy;
    this.segment = 0; this.counts = []; this.specialSegments = 0;
    this.paused = false; this.stopped = false;
    this.impl.setup(this.area);
    this.setupProgress();
    this.startSegment();
  },
  /* 진행 표시: 상단 바 가운데 칸 4개 (상의·하의·신발·액세서리), 지금 구간은 시간만큼 차오름 */
  setupProgress() {
    const bar = document.querySelector('[data-view="game"] .topbar');
    let el = bar.querySelector('.game-progress');
    if (!el) { el = document.createElement('div'); el.className = 'game-progress'; el.setAttribute('role', 'img'); bar.appendChild(el); }
    el.dataset.mood = this.mood;
    el.innerHTML = DATA.slots.map(() => '<span class="game-progress__seg"><span class="game-progress__fill"></span></span>').join('');
    this.fills = [...el.querySelectorAll('.game-progress__fill')];
    this.progressEl = el;
    this.setProgress(0);
  },
  setProgress(ratio) {
    this.fills.forEach((f, i) => { f.style.width = (i < this.segment ? 100 : i === this.segment ? Math.round(ratio * 100) : 0) + '%'; });
    const done = Math.min(this.segment, 4);
    this.progressEl.setAttribute('aria-label', done < 4 ? `아이템 4개 중 ${done}개 받음, 지금 ${DATA.slotLabel[DATA.slots[done]]} 모으는 중` : '아이템 4개 모두 받음');
  },
  startSegment() {
    this.t = 0; this.count = 0; this.inBreak = false;
    this.impl.startSegment();
    this.last = performance.now();
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame((now) => this.tick(now));
  },
  tick(now) {
    if (this.stopped) return;
    const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now;
    if (!this.paused && !this.inBreak) {
      this.t += dt;
      const len = DATA.game.segmentSeconds;
      this.impl.update(dt, Math.min(1, this.t / len));
      this.fills[this.segment].style.width = Math.min(100, this.t / len * 100) + '%';
      if (this.t >= len) this.endSegment();
    }
    this.raf = requestAnimationFrame((n) => this.tick(n));
  },
  endSegment() {
    this.inBreak = true;
    this.impl.finishSegment();
    const slot = DATA.slots[this.segment];
    const id = App.pickItem(slot);
    const beat = this.segment > 0 && this.count >= this.counts[this.segment - 1];   /* 앞 구간과 같거나 많으면 특별 아이템 +1 (2026-11-30 결정) */
    if (beat) this.specialSegments += 1;
    this.counts.push(this.count);
    const toast = document.createElement('div');
    toast.className = 'toast'; toast.setAttribute('role', 'status');
    toast.innerHTML = `<img src="${Item.icon(id)}" alt=""><div class="toast__text"><span class="toast__title">${DATA.slotLabel[slot]} 획득!</span>${beat ? '<span class="toast__special">+ 특별 아이템</span>' : ''}</div>`;
    this.area.appendChild(toast);
    Sound.play('get');
    this.breakTimer = setTimeout(() => this.afterBreak(toast), 1400);
  },
  afterBreak(toast) {
    if (this.paused) { this.pendingBreak = toast; return; }
    toast.remove();
    this.segment += 1;
    this.setProgress(0);
    if (this.segment < 4) this.startSegment();
    else { this.stop(); App.pickSpecials(this.specialSegments); App.go('result'); }
  },
  pause() { this.paused = true; },
  resume() {
    this.paused = false; this.last = performance.now();
    if (this.pendingBreak) { const t = this.pendingBreak; this.pendingBreak = null; this.afterBreak(t); }
  },
  stop() { this.stopped = true; cancelAnimationFrame(this.raf); clearTimeout(this.breakTimer); this.pendingBreak = null; }
};
App.hooks.game = {
  enter() { Game.run(App.state.mood); },
  pause() { Game.pause(); },
  resume() { Game.resume(); },
  leave() { Game.stop(); }
};

/* ── P02-S03 고민 선택 ── */
App.hooks.worry = {
  enter() {
    const list = document.getElementById('worry-list');
    list.innerHTML = DATA.worries.map((w, i) => `<button class="worry-btn" data-worry="${i}">${w.text}</button>`).join('');
    list.onclick = (e) => {
      const b = e.target.closest('[data-worry]'); if (!b) return;
      App.state.worry = Number(b.dataset.worry);
      App.go('note');
    };
  }
};

/* ── P02-S05 결과 ── */
App.hooks.result = {
  enter() {
    const st = App.state, box = document.getElementById('result');
    const items = DATA.slots.map((s, i) => itemCardHTML(st.items[s], st.mood === 'sad', 150 + i * 120)).join('');
    if (st.mood !== 'sad') {
      const dots = `<img class="result__burst" src="src/assets/P02/result_burst_${st.mood}.png" alt="" aria-hidden="true">`;
      box.className = 'result';
      box.innerHTML = `
        <div class="result__hero">${dots}<img class="result__mallang" src="src/assets/common/mallang-trim/mallang_${st.mood}.png" alt="${DATA.moods[st.mood].label} 말랑이"></div>
        <h1 class="title title--26 result__title">${DATA.moods[st.mood].result}</h1>
        <p class="result__label">받은 아이템</p>
        <div class="result__items">${items}</div>
        <p class="result__label result__label--special">✦ 특별 아이템</p>
        <div class="result__specials">${st.specials.map((id, i) => itemCardHTML(id, false, 650 + i * 120)).join('')}</div>
        <button class="btn btn--primary result__go" data-go="decorate">말랑이 꾸미러 가기</button>`;
      return;
    }
    const comfort = DATA.worries[st.worry].comfort;
    box.className = 'result result--sad';
    box.innerHTML = `
      <div class="result__sad-hero"><img src="src/assets/common/mallang-trim/mallang_sad.png" alt="슬픈 파란 말랑이"><div class="bubble">${comfort}</div></div>
      <h1 class="title title--24 result__title">${DATA.moods.sad.result}</h1>
      <p class="result__label">받은 아이템</p>
      <div class="result__items">${items}</div>
      <div class="dice-box"><div class="dice" id="dice" role="img" aria-label="주사위"></div><p>마음을 털어놔 줘서 고마워요.<br>주사위를 굴려 보세요!</p></div>
      <button class="btn btn--secondary dice-btn" id="dice-btn">주사위 굴리기</button>
      <div id="sad-specials" hidden>
        <p class="result__label result__label--special">✦ 특별 아이템</p>
        <div class="result__specials" id="sad-special-list"></div>
      </div>
      <div class="result__spacer"></div>
      <button class="btn btn--primary" data-go="decorate" id="sad-go" disabled>말랑이 꾸미러 가기</button>`;
    drawDice(document.getElementById('dice'), 0);
    document.getElementById('dice-btn').onclick = () => rollDice();
  }
};
/* 주사위: 0은 굴리기 전(눈 없음), 1~3은 나온 수 */
const DICE_IMG = n => `src/assets/P02/dice_${n}.png`;
[0, 1, 2, 3].forEach(n => { new Image().src = DICE_IMG(n); });
function drawDice(el, n) {
  el.innerHTML = `<img src="${DICE_IMG(n)}" alt="" width="56" height="56">`;
  el.setAttribute('aria-label', n ? `주사위 ${n}` : '주사위');
}
function rollDice() {
  const btn = document.getElementById('dice-btn'), dice = document.getElementById('dice');
  btn.disabled = true;
  const n = 1 + Math.floor(Math.random() * 3);
  let k = 0;
  dice.classList.add('is-rolling');
  Sound.play('dice');
  const spin = setInterval(() => { drawDice(dice, 1 + (k++ % 3)); }, 90);
  setTimeout(() => {
    clearInterval(spin); dice.classList.remove('is-rolling'); drawDice(dice, n);
    btn.textContent = `주사위 굴리기 · ${n}가 나왔어요`;
    App.pickSpecials(n); App.state.rolled = true;
    document.getElementById('sad-special-list').innerHTML = App.state.specials.map((id, i) => itemCardHTML(id, true, i * 120)).join('');
    document.getElementById('sad-specials').hidden = false;
    document.getElementById('sad-go').disabled = false;
  }, 650);
}

document.addEventListener('DOMContentLoaded', () => App.init());
