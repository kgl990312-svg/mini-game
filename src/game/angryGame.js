/* 화나요 — 화난 말랑이 터치하기 (2026-12-01 규칙 변경)
   - 평소: 화난 말랑이만 나옴. 누르면 +1점, 콤보 +1
   - 콤보 3부터 '콤보 타임': 화나요·좋아요·슬퍼요 말랑이가 섞여 나오고 더 빨라짐
     · 화난 말랑이를 누르면 +2점
     · 좋아요·슬퍼요 말랑이를 누르면 점수는 그대로, 콤보만 끊김 (말랑이가 도리도리)
   - 화난 말랑이를 놓치면(저절로 사라지면) 콤보가 끊기고 다시 화난 말랑이만 나옴
   game: 진행 상태(paused·inBreak·count)를 가진 게임 진행 객체 */
import { DATA, mallangTrimImg } from '../data/data.js';
import { Sound } from '../lib/sound.js';

const LABEL = { angry: '화난 말랑이 터치하기', happy: '웃는 말랑이 (누르지 마세요)', sad: '슬픈 말랑이 (누르지 마세요)' };

export function createAngryGame(area, game) {
  const cfg = DATA.game.angry;
  let pieces = [], acc = 0, combo = 0;

  const comboTime = () => combo >= cfg.comboFrom;

  function floatLabel(text, cls, pc) {
    const label = document.createElement('div');
    label.className = 'combo-label ' + cls;
    label.textContent = text;
    label.style.left = (parseFloat(pc.el.style.left) + pc.size * 0.4) + 'px';
    label.style.top = (parseFloat(pc.el.style.top) - 10) + 'px';
    area.appendChild(label);
    setTimeout(() => label.remove(), 800);
  }

  /* 콤보 타임 시작·끝: 영역 테두리가 반짝이고, 시작할 때 안내 문구를 잠깐 띄움 */
  function setComboTime(on) {
    area.classList.toggle('is-combo-time', on);
    if (on) {
      const banner = document.createElement('div');
      banner.className = 'combo-banner';
      banner.setAttribute('role', 'status');
      banner.innerHTML = '콤보 타임!<small>화난 말랑이만 눌러요</small>';
      area.appendChild(banner);
      setTimeout(() => banner.remove(), 1400);
    }
  }

  function breakCombo() {
    const was = comboTime();
    combo = 0;
    if (was) {
      setComboTime(false);
      /* 다시 화난 말랑이만: 남아 있는 좋아요·슬퍼요 말랑이는 사라짐 */
      pieces.forEach((pc) => { if (!pc.done && pc.kind !== 'angry') fade(pc); });
    }
  }

  function spawn() {
    const W = area.clientWidth, H = area.clientHeight;
    let kind = 'angry';
    if (comboTime() && Math.random() >= cfg.comboAngryRate) kind = Math.random() < 0.5 ? 'happy' : 'sad';
    const size = 74 + Math.random() * 40;
    const btn = document.createElement('button');
    btn.className = 'piece piece--' + kind;
    btn.setAttribute('aria-label', LABEL[kind]);
    btn.style.width = size + 'px';
    btn.style.left = (10 + Math.random() * Math.max(0, W - size - 20)) + 'px';
    btn.style.top = (10 + Math.random() * Math.max(0, H - size * 1.2 - 140)) + 'px';
    btn.innerHTML = `<img src="${mallangTrimImg(kind)}" alt="" draggable="false">`;
    const life = comboTime() ? cfg.comboLifeSeconds : cfg.lifeSeconds;
    const pc = { el: btn, age: 0, life, done: false, size, kind };
    btn.addEventListener('pointerdown', (e) => { e.preventDefault(); touch(pc); });
    btn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); touch(pc); } });
    area.appendChild(btn);
    pieces.push(pc);
  }

  function touch(pc) {
    if (pc.done || game.paused || game.inBreak) return;
    if (pc.kind === 'angry') pop(pc);
    else wrong(pc);
  }

  /* 화난 말랑이 터치: 평소 +1점, 콤보 타임 +2점 */
  function pop(pc, quiet) {
    pc.done = true;
    if (!quiet) {
      const bonus = comboTime();
      game.count += bonus ? cfg.comboScore : 1;
      combo += 1;
      game.bestCombo = Math.max(game.bestCombo, combo);   /* 콤보 미션용 최고 콤보 */
      Sound.play('pop', { combo });
      if (bonus) { pc.el.classList.add('is-combo'); floatLabel(`+${cfg.comboScore}`, 'combo-label--score', pc); }
      if (combo === cfg.comboFrom) setComboTime(true);
      /* 콤보 수는 5, 10, 15…에서만 띄움 — 화면이 복잡하지 않게 */
      else if (combo >= 5 && combo % 5 === 0) floatLabel(`콤보 ${combo}!`, 'combo-label--angry', pc);
      const ring = document.createElement('span');
      ring.className = 'popped-ring';
      ring.style.left = pc.el.style.left; ring.style.top = pc.el.style.top;
      ring.style.width = ring.style.height = pc.size + 'px';
      area.appendChild(ring);
      setTimeout(() => ring.remove(), 500);
    }
    pc.el.classList.add('is-popping');
    setTimeout(() => pc.el.remove(), 230);
  }

  /* 좋아요·슬퍼요 말랑이 터치: 점수 없이 콤보만 끊김 */
  function wrong(pc) {
    pc.done = true;
    pc.el.classList.add('is-wrong');
    setTimeout(() => pc.el.remove(), 450);
    breakCombo();
  }

  function fade(pc) {
    pc.done = true;
    pc.el.classList.add('is-expiring');
    setTimeout(() => pc.el.remove(), 400);
  }

  return {
    startSegment() { pieces = []; acc = 0; combo = 0; setComboTime(false); },
    update(dt, p) {
      let rate = cfg.rateStart + (cfg.rateEnd - cfg.rateStart) * p;   /* 1초에 1개 → 3개 */
      if (comboTime()) rate *= cfg.comboRateBoost;                   /* 콤보 타임엔 더 빨라짐 */
      acc += rate * dt;
      while (acc >= 1) { acc -= 1; spawn(); }
      pieces.forEach((pc) => {
        if (pc.done) return;
        pc.age += dt;
        if (pc.age >= pc.life) {
          fade(pc);
          if (pc.kind === 'angry') breakCombo();   /* 화난 말랑이를 놓치면 콤보가 끊김 */
        }
      });
      pieces = pieces.filter((pc) => !pc.done);
    },
    /* 구간이 끝나면 남은 화난 말랑이는 한꺼번에 터지고, 나머지는 사라짐 */
    finishSegment() {
      pieces.forEach((pc) => { if (!pc.done) { if (pc.kind === 'angry') pop(pc, true); else fade(pc); } });
      pieces = [];
      setComboTime(false);
    }
  };
}
