/* 좋아요 — 반짝이만 골라 바구니로 받기 (색종이·별사탕은 피함, 2026-11-30 결정) */
const GameHappy = {
  target: 'sparkle',
  avoid: ['confetti', 'candy'],   /* 피할 것: 색종이·별사탕 (반반) */
  setup(area) {
    this.area = area;
    area.innerHTML = `
      <div class="catcher" id="catcher" tabindex="0" role="slider" aria-label="바구니 위치. 왼쪽·오른쪽 화살표로 움직여요" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">
        <img class="catcher__mallang" src="src/assets/common/mallang-trim/mallang_happy.png" alt="웃는 노란 말랑이" draggable="false">
        <img class="catcher__basket" src="src/assets/P02/trim/obj_basket.png" alt="바구니" draggable="false">
      </div>
      <p class="game__hint">바구니를 좌우로 끌어요</p>`;
    this.catcher = area.querySelector('#catcher');
    this.x = (area.clientWidth - 150) / 2;
    this.place();
    const move = (clientX) => {
      const r = area.getBoundingClientRect();
      this.x = clientX - r.left - 75;   /* 바구니는 좌우로만 움직임 */
      this.place();
    };
    area.onpointerdown = (e) => { if (Game.paused) return; this.dragging = true; area.setPointerCapture(e.pointerId); move(e.clientX); };
    area.onpointermove = (e) => { if (this.dragging && !Game.paused) move(e.clientX); };
    area.onpointerup = area.onpointercancel = () => { this.dragging = false; };
    this.catcher.onkeydown = (e) => {
      if (Game.paused) return;
      if (e.key === 'ArrowLeft') { this.x -= 30; this.place(); e.preventDefault(); }
      if (e.key === 'ArrowRight') { this.x += 30; this.place(); e.preventDefault(); }
    };
  },
  place() {
    const max = this.area.clientWidth - 150;
    this.x = Math.max(0, Math.min(max, this.x));
    this.catcher.style.left = this.x + 'px';
    this.catcher.setAttribute('aria-valuenow', String(Math.round(this.x / max * 100) || 0));
  },
  startSegment() { this.items = []; this.acc = 0; this.combo = 0; this.setExcited(false); },
  update(dt, p) {
    const cfg = DATA.game.happy;
    const rate = cfg.rateStart + (cfg.rateEnd - cfg.rateStart) * p;   /* 1초에 1개 → 2개 */
    this.acc += rate * dt;
    while (this.acc >= 1) { this.acc -= 1; this.spawn(p); }
    const H = this.area.clientHeight;
    const basketTop = H - 30 - 230 + 118;          /* 바구니 윗면 */
    const speed = (basketTop + 60) / cfg.fallSeconds;   /* 위에서 바구니까지 약 3초 */
    this.items.forEach((it) => {
      if (it.done) return;
      it.y += speed * dt;
      it.el.style.transform = `translateY(${it.y}px)`;
      const cx = it.x + it.size / 2;
      if (it.y + it.size >= basketTop + 10 && it.y < basketTop + 30) {
        if (cx > this.x + 22 && cx < this.x + 128) this.catch(it);
      } else if (it.y > H) this.miss(it);
    });
  },
  spawn(p) {
    const W = this.area.clientWidth;
    const size = 48 + Math.random() * 22;
    const cfg = DATA.game.happy;
    const targetRate = cfg.targetStart + (cfg.targetEnd - cfg.targetStart) * p;   /* 반짝이 70% → 50% (2026-11-30 결정) */
    const kind = Math.random() < targetRate ? this.target : this.avoid[Math.floor(Math.random() * this.avoid.length)];
    const img = document.createElement('img');
    img.className = 'fall'; img.alt = ''; img.src = `src/assets/P02/trim/obj_happy_${kind}.png`;
    img.style.width = size + 'px';
    const x = 10 + Math.random() * (W - size - 20);
    img.style.left = x + 'px'; img.style.top = '0';
    img.style.transform = 'translateY(-70px)';
    this.area.appendChild(img);
    this.items.push({ el: img, x, y: -70, size, done: false, kind });
  },
  catch(it) {
    it.done = true; it.el.remove();
    if (it.kind !== this.target) {
      /* 반짝이가 아닌 걸 받으면 점수 없이 콤보만 끊기고 바구니가 도리도리 */
      this.combo = 0; this.setExcited(false);
      Sound.play('oops');
      this.catcher.animate([{ translate: '0 0' }, { translate: '-8px 0' }, { translate: '8px 0' }, { translate: '-5px 0' }, { translate: '0 0' }], { duration: 300 });
      return;
    }
    Game.count += 1;
    this.combo += 1;
    Sound.play('catch', { combo: this.combo });
    this.catcher.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-6px)' }, { transform: 'translateY(0)' }], { duration: 200 });
    if (this.combo >= DATA.game.happy.comboFrom) {
      this.setExcited(true);
      let label = this.area.querySelector('.combo-label--happy');
      if (!label) { label = document.createElement('div'); label.className = 'combo-label combo-label--happy'; this.area.appendChild(label); }
      label.textContent = `신나요! 콤보 ${this.combo}`;
    }
  },
  miss(it) {
    it.done = true; it.el.remove();
    if (it.kind !== this.target) return;      /* 피해야 할 건 바닥에 떨어져도 괜찮음 */
    this.combo = 0; this.setExcited(false);   /* 반짝이를 놓치면 콤보만 끊김 */
  },
  setExcited(on) {
    if (!this.catcher) return;
    this.catcher.classList.toggle('is-excited', on);
    if (!on) { const l = this.area.querySelector('.combo-label--happy'); if (l) l.remove(); }
  },
  /* 구간이 끝나면 남은 것이 바구니로 모임 */
  finishSegment() {
    const tx = this.x + 75;
    this.items.forEach((it) => {
      if (it.done) return;
      it.done = true;
      it.el.style.transition = 'transform .5s ease-in, opacity .5s';
      it.el.style.transform = `translate(${tx - it.x - it.size / 2}px, ${this.area.clientHeight - 140}px) scale(.4)`;
      it.el.style.opacity = '0';
      setTimeout(() => it.el.remove(), 520);
    });
    this.items = [];
    this.setExcited(false);
  }
};
