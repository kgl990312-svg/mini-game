/* 화나요 — 화 덩어리 터뜨리기 */
const GameAngry = {
  setup(area) { this.area = area; },
  startSegment() {
    this.pieces = []; this.acc = 0; this.combo = 0;
  },
  update(dt, p) {
    const cfg = DATA.game.angry;
    const rate = cfg.rateStart + (cfg.rateEnd - cfg.rateStart) * p;   /* 1초에 1개 → 3개 */
    this.acc += rate * dt;
    while (this.acc >= 1) { this.acc -= 1; this.spawn(); }
    this.pieces.forEach((pc) => {
      pc.age += dt;
      if (pc.age >= cfg.lifeSeconds && !pc.done) this.expire(pc);   /* 3초 뒤 저절로 작아지며 사라짐 */
    });
  },
  spawn() {
    const W = this.area.clientWidth, H = this.area.clientHeight;
    const size = 74 + Math.random() * 56;
    const kind = 'cloud';   /* 화 덩어리는 구름 한 종류만 (2026-11-30 결정) */
    const btn = document.createElement('button');
    btn.className = 'piece';
    btn.setAttribute('aria-label', '빨간 구름 터뜨리기');
    btn.style.width = size + 'px';
    btn.style.left = (10 + Math.random() * Math.max(0, W - size - 20)) + 'px';
    btn.style.top = (10 + Math.random() * Math.max(0, H - size - 140)) + 'px';
    btn.innerHTML = `<img src="src/assets/P02/trim/obj_angry_${kind}.png" alt="" draggable="false">`;
    const pc = { el: btn, age: 0, done: false, size };
    btn.addEventListener('pointerdown', (e) => { e.preventDefault(); this.pop(pc); });
    btn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.pop(pc); } });
    this.area.appendChild(btn);
    this.pieces.push(pc);
  },
  pop(pc, quiet) {
    if (pc.done || Game.paused || Game.inBreak && !quiet) return;
    pc.done = true;
    const cfg = DATA.game.angry;
    if (!quiet) {
      Game.count += 1;
      this.combo += 1;   /* 터뜨릴 때마다 콤보 +1, 구름을 놓쳐야만 끊김 (2026-11-30 결정) */
      Sound.play('pop', { combo: this.combo });
      if (this.combo >= cfg.comboFrom) {
        pc.el.classList.add('is-combo');
      }
      /* 콤보 표시는 3(시작), 5, 10, 15…에서만 띄움 — 화면이 복잡하지 않게 (2026-11-30 결정) */
      if (this.combo === cfg.comboFrom || (this.combo >= 5 && this.combo % 5 === 0)) {
        const label = document.createElement('div');
        label.className = 'combo-label combo-label--angry';
        label.textContent = `콤보 ${this.combo}!`;
        label.style.left = (parseFloat(pc.el.style.left) + pc.size * 0.4) + 'px';
        label.style.top = (parseFloat(pc.el.style.top) - 10) + 'px';
        this.area.appendChild(label);
        setTimeout(() => label.remove(), 800);
      }
      const ring = document.createElement('span');
      ring.className = 'popped-ring';
      ring.style.left = pc.el.style.left; ring.style.top = pc.el.style.top;
      ring.style.width = ring.style.height = pc.size + 'px';
      this.area.appendChild(ring);
      setTimeout(() => ring.remove(), 500);
    }
    pc.el.classList.add('is-popping');
    setTimeout(() => pc.el.remove(), 230);
  },
  expire(pc) {
    pc.done = true;
    this.combo = 0;   /* 구름이 저절로 사라지면 콤보가 끊김 */
    pc.el.classList.add('is-expiring');
    setTimeout(() => pc.el.remove(), 400);
  },
  /* 구간이 끝나면 남은 화 덩어리가 한꺼번에 터짐 */
  finishSegment() {
    this.pieces.forEach((pc) => { if (!pc.done) this.pop(pc, true); });
    this.pieces = [];
  }
};
