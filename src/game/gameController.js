/* P02-S02 게임 진행 (화나요·좋아요 공통): 구간 4개 × 10초, 구간마다 아이템 1개
   특별 아이템은 결과 화면의 주사위로 정함 (2026-12-01, 이전: 앞 구간보다 점수가 같거나 많으면 +1)
   React 화면(GameView)이 게임 영역·진행 표시 요소를 넘겨 주고, 매 프레임 움직임은 여기서 직접 처리 */
import { DATA, Item, randomItem } from '../data/data.js';
import { Sound } from '../lib/sound.js';
import { createAngryGame } from './angryGame.js';
import { createHappyGame } from './happyGame.js';

export function createGame({ mood, area, fills, progressEl, onFinish }) {
  const g = {
    paused: false, inBreak: false, stopped: false, count: 0,
    segment: 0, items: {}, total: 0,   /* total: 끝난 구간 점수 합 */
    bestCombo: 0, missionDone: false,  /* 콤보 미션: 게임 전체 최고 콤보 */
    t: 0, last: 0, raf: 0, breakTimer: 0, pendingBreak: null
  };
  area.innerHTML = '';
  const impl = mood === 'angry' ? createAngryGame(area, g) : createHappyGame(area, g);

  /* 점수: 게임 영역 오른쪽 위에 계속 보임 (2026-12-01) */
  const scoreEl = document.createElement('div');
  scoreEl.className = 'game-score';
  scoreEl.setAttribute('aria-hidden', 'true');
  area.appendChild(scoreEl);
  let shown = -1;
  function showScore() {
    const now = g.total + g.count;
    if (now === shown) return;
    if (now > shown && shown >= 0) { scoreEl.classList.remove('is-up'); void scoreEl.offsetWidth; scoreEl.classList.add('is-up'); }
    shown = now;
    scoreEl.innerHTML = `<b>${now}</b>점`;
  }

  /* 진행 표시: 상단 바 가운데 칸 4개 (상의·하의·신발·액세서리), 지금 구간은 시간만큼 차오름 */
  function setProgress(ratio) {
    fills.forEach((f, i) => { f.style.width = (i < g.segment ? 100 : i === g.segment ? Math.round(ratio * 100) : 0) + '%'; });
    const done = Math.min(g.segment, 4);
    progressEl.setAttribute('aria-label', done < 4 ? `아이템 4개 중 ${done}개 받음, 지금 ${DATA.slotLabel[DATA.slots[done]]} 모으는 중` : '아이템 4개 모두 받음');
  }

  function startSegment() {
    g.t = 0; g.count = 0; g.inBreak = false;
    impl.startSegment(DATA.slots[g.segment]);
    g.last = performance.now();
    cancelAnimationFrame(g.raf);
    g.raf = requestAnimationFrame(tick);
  }

  function tick(now) {
    if (g.stopped) return;
    const dt = Math.min(0.05, (now - g.last) / 1000); g.last = now;
    if (!g.paused && !g.inBreak) {
      g.t += dt;
      const len = DATA.game.segmentSeconds;
      impl.update(dt, Math.min(1, g.t / len));
      fills[g.segment].style.width = Math.min(100, g.t / len * 100) + '%';
      if (g.t >= len) endSegment();
    }
    showScore();
    checkMission();
    g.raf = requestAnimationFrame(tick);
  }

  /* 콤보 미션 성공: 처음 달성한 순간 한 번만 위쪽에 알림 (콤보 타임 안내와 겹치지 않게 위치를 다르게) */
  function checkMission() {
    if (g.missionDone || g.bestCombo < DATA.game.missionCombo) return;
    g.missionDone = true;
    const banner = document.createElement('div');
    banner.className = 'combo-banner combo-banner--mission';
    banner.setAttribute('role', 'status');
    banner.innerHTML = '🎲 콤보 미션 성공!<small>게임이 끝나면 주사위를 받아요</small>';
    area.appendChild(banner);
    setTimeout(() => banner.remove(), 1600);
  }

  function endSegment() {
    g.inBreak = true;
    impl.finishSegment();
    g.total += g.count; g.count = 0;
    const slot = DATA.slots[g.segment];
    const id = randomItem(mood, slot);
    g.items[slot] = id;
    const toast = document.createElement('div');
    toast.className = 'toast'; toast.setAttribute('role', 'status');
    toast.innerHTML = `<img src="${Item.icon(id)}" alt=""><div class="toast__text"><span class="toast__title">${DATA.slotLabel[slot]} 획득!</span></div>`;
    area.appendChild(toast);
    Sound.play('get');
    g.breakTimer = setTimeout(() => afterBreak(toast), 1400);
  }

  function afterBreak(toast) {
    if (g.paused) { g.pendingBreak = toast; return; }
    toast.remove();
    g.segment += 1;
    setProgress(0);
    if (g.segment < 4) startSegment();
    else { stop(); onFinish({ items: g.items, score: g.total, bestCombo: g.bestCombo }); }
  }

  function stop() { g.stopped = true; cancelAnimationFrame(g.raf); clearTimeout(g.breakTimer); g.pendingBreak = null; }

  setProgress(0);
  showScore();
  startSegment();

  return {
    pause() { g.paused = true; },
    resume() {
      g.paused = false; g.last = performance.now();
      if (g.pendingBreak) { const t = g.pendingBreak; g.pendingBreak = null; afterBreak(t); }
    },
    stop
  };
}
