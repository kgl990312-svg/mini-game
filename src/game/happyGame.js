/* 좋아요 — 구간마다 정해진 것만 골라 바구니로 받기 (2026-12-01 결정)
   상의 반짝이 → 하의 폭죽 → 신발 색종이 → 액세서리 별사탕. 나머지 셋은 피할 것.
   구간이 시작하면 '이번엔 ○○를 받아요' 안내가 잠깐 뜨고, 게임 중엔 위쪽에 받을 것 그림이 계속 보임 */
import { DATA, HAPPY_OBJ, happyObjImg, mallangTrimImg } from '../data/data.js';
import { asset } from '../lib/assets.js';
import { Sound } from '../lib/sound.js';

const KINDS = Object.keys(HAPPY_OBJ);
Object.values(DATA.game.happy.targets).forEach((k) => { new Image().src = happyObjImg(k); });

export function createHappyGame(area, game) {
  const cfg = DATA.game.happy;
  let items = [], acc = 0, combo = 0, x = 0, dragging = false;
  let target = 'sparkle', avoid = [], intro = 0;

  area.innerHTML = `
    <div class="catcher" tabindex="0" role="slider" aria-label="바구니 위치. 왼쪽·오른쪽 화살표로 움직여요" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">
      <img class="catcher__mallang" src="${mallangTrimImg('happy')}" alt="웃는 노란 말랑이" draggable="false">
      <img class="catcher__basket" src="${asset('P02/trim/obj_basket.webp')}" alt="바구니" draggable="false">
    </div>
    <p class="game__hint">바구니를 좌우로 끌어요</p>
    <div class="happy-target" aria-hidden="true"><span>받을 것</span><img alt=""></div>`;
  const catcher = area.querySelector('.catcher');
  const targetBadge = area.querySelector('.happy-target');

  /* 구간 시작 안내: 받을 것 그림 + 문구 */
  function showIntro() {
    const info = HAPPY_OBJ[target];
    targetBadge.querySelector('img').src = happyObjImg(target);
    targetBadge.classList.remove('is-new'); void targetBadge.offsetWidth; targetBadge.classList.add('is-new');
    const banner = document.createElement('div');
    banner.className = 'target-banner';
    banner.setAttribute('role', 'status');
    banner.innerHTML = `<img src="${happyObjImg(target)}" alt=""><span>이번엔 <b>${info.obj}</b> 받아요</span>`;
    area.appendChild(banner);
    setTimeout(() => banner.remove(), DATA.game.happy.introSeconds * 1000 + 300);
  }

  function place() {
    const max = area.clientWidth - 150;
    x = Math.max(0, Math.min(max, x));
    catcher.style.left = x + 'px';
    catcher.setAttribute('aria-valuenow', String(Math.round(x / max * 100) || 0));
  }
  x = (area.clientWidth - 150) / 2;
  place();

  const move = (clientX) => {
    const r = area.getBoundingClientRect();
    x = clientX - r.left - 75;   /* 바구니는 좌우로만 움직임 */
    place();
  };
  area.onpointerdown = (e) => { if (game.paused) return; dragging = true; area.setPointerCapture(e.pointerId); move(e.clientX); };
  area.onpointermove = (e) => { if (dragging && !game.paused) move(e.clientX); };
  area.onpointerup = area.onpointercancel = () => { dragging = false; };
  catcher.onkeydown = (e) => {
    if (game.paused) return;
    if (e.key === 'ArrowLeft') { x -= 30; place(); e.preventDefault(); }
    if (e.key === 'ArrowRight') { x += 30; place(); e.preventDefault(); }
  };

  function setExcited(on) {
    catcher.classList.toggle('is-excited', on);
    if (!on) { const l = area.querySelector('.combo-label--happy'); if (l) l.remove(); }
  }

  function spawn(p) {
    const W = area.clientWidth;
    const size = 48 + Math.random() * 22;
    const targetRate = cfg.targetStart + (cfg.targetEnd - cfg.targetStart) * p;   /* 받을 것 70% → 50% (2026-11-30 결정) */
    const kind = Math.random() < targetRate ? target : avoid[Math.floor(Math.random() * avoid.length)];
    const img = document.createElement('img');
    img.className = 'fall'; img.alt = ''; img.src = happyObjImg(kind);
    img.style.width = size + 'px';
    const ix = 10 + Math.random() * (W - size - 20);
    img.style.left = ix + 'px'; img.style.top = '0';
    img.style.transform = 'translateY(-70px)';
    area.appendChild(img);
    items.push({ el: img, x: ix, y: -70, size, done: false, kind });
  }

  function catchIt(it) {
    it.done = true; it.el.remove();
    if (it.kind !== target) {
      /* 받을 것이 아닌 걸 받으면 점수 없이 콤보만 끊기고 바구니가 도리도리 */
      combo = 0; setExcited(false);
      catcher.animate([{ translate: '0 0' }, { translate: '-8px 0' }, { translate: '8px 0' }, { translate: '-5px 0' }, { translate: '0 0' }], { duration: 300 });
      return;
    }
    game.count += 1;
    combo += 1;
    game.bestCombo = Math.max(game.bestCombo, combo);   /* 콤보 미션용 최고 콤보 */
    Sound.play('catch', { combo });
    catcher.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-6px)' }, { transform: 'translateY(0)' }], { duration: 200 });
    if (combo >= cfg.comboFrom) {
      setExcited(true);
      let label = area.querySelector('.combo-label--happy');
      if (!label) { label = document.createElement('div'); label.className = 'combo-label combo-label--happy'; area.appendChild(label); }
      label.textContent = `신나요! 콤보 ${combo}`;
    }
  }

  function miss(it) {
    it.done = true; it.el.remove();
    if (it.kind !== target) return;      /* 피해야 할 건 바닥에 떨어져도 괜찮음 */
    combo = 0; setExcited(false);         /* 받을 것을 놓치면 콤보만 끊김 */
  }

  return {
    startSegment(slot) {
      items = []; acc = 0; combo = 0; setExcited(false);
      target = cfg.targets[slot];
      avoid = KINDS.filter((k) => k !== target);   /* 피할 것: 나머지 셋 (같은 비율) */
      intro = cfg.introSeconds;
      showIntro();
    },
    update(dt, p) {
      const rate = cfg.rateStart + (cfg.rateEnd - cfg.rateStart) * p;   /* 1초에 1개 → 2개 */
      if (intro > 0) intro -= dt;          /* 안내가 떠 있는 동안은 떨어뜨리지 않음 */
      else acc += rate * dt;
      while (acc >= 1) { acc -= 1; spawn(p); }
      const H = area.clientHeight;
      const basketTop = H - 30 - 230 + 118;               /* 바구니 윗면 */
      const speed = (basketTop + 60) / cfg.fallSeconds;   /* 위에서 바구니까지 약 3초 */
      items.forEach((it) => {
        if (it.done) return;
        it.y += speed * dt;
        it.el.style.transform = `translateY(${it.y}px)`;
        const cx = it.x + it.size / 2;
        if (it.y + it.size >= basketTop + 10 && it.y < basketTop + 30) {
          if (cx > x + 22 && cx < x + 128) catchIt(it);
        } else if (it.y > H) miss(it);
      });
    },
    /* 구간이 끝나면 남은 것이 바구니로 모임 */
    finishSegment() {
      const tx = x + 75;
      items.forEach((it) => {
        if (it.done) return;
        it.done = true;
        it.el.style.transition = 'transform .5s ease-in, opacity .5s';
        it.el.style.transform = `translate(${tx - it.x - it.size / 2}px, ${area.clientHeight - 140}px) scale(.4)`;
        it.el.style.opacity = '0';
        setTimeout(() => it.el.remove(), 520);
      });
      items = [];
      setExcited(false);
    }
  };
}
