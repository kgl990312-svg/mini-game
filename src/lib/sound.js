/* 효과음 — 파일 없이 브라우저 기본 소리 기능(Web Audio)으로 직접 만든 소리.
   소리 버튼을 켰을 때만 남. 처음에는 꺼진 상태.
   필수 7개: pop(터짐) catch(받기) get(획득) whoosh(쪽지) dice(주사위) dress(입히기) save(저장)
   콤보는 pop·catch를 음만 높여 재생
   추가: oops(좋아요에서 색종이·별사탕을 잘못 받음 + 화나요 콤보 타임에 다른 말랑이를 누름 — 필요 없으면 src/game/happyGame.js·angryGame.js의 Sound.play('oops') 한 줄씩 지우면 됨) */
export const Sound = {
  enabled: false,   /* 소리 버튼 상태 — App이 바꿔 줌 */
  ctx: null,
  unlock() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!this.ctx) this.ctx = new AC();
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },
  /* 전체 볼륨 1.6배 + 리미터 (소리가 겹쳐 너무 커지면 눌러 줌) */
  out() {
    const c = this.ctx;
    if (c._out) return c._out;
    const g = c.createGain(), lim = c.createDynamicsCompressor();
    g.gain.value = 1.6;
    lim.threshold.value = -6; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = 0.003; lim.release.value = 0.1;
    g.connect(lim).connect(c.destination);
    c._out = g;
    return g;
  },
  play(name, opt) {
    if (!this.enabled || !this.ctx) return;
    try { this[name] && this[name](this.ctx.currentTime, opt || {}); } catch (e) { /* 소리가 안 나도 게임은 그대로 */ }
  },

  /* 기본 재료: 음 하나 (주파수가 start → end로 바뀜) */
  tone(t, { type = 'sine', from, to = from, dur, vol = 0.25, delay = 0 }) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    const s = t + delay;
    o.type = type;
    o.frequency.setValueAtTime(from, s);
    if (to !== from) o.frequency.exponentialRampToValueAtTime(to, s + dur);
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(vol, s + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
    o.connect(g).connect(this.out());
    o.start(s); o.stop(s + dur + 0.02);
  },
  /* 기본 재료: 바람 소리 (잡음을 거름) */
  noise(t, { dur, from, to, vol = 0.2, delay = 0, q = 1 }) {
    const c = this.ctx, len = Math.ceil(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    const s = t + delay;
    src.buffer = buf; f.type = 'bandpass'; f.Q.value = q;
    f.frequency.setValueAtTime(from, s);
    f.frequency.exponentialRampToValueAtTime(to, s + dur);
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(vol, s + dur * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
    src.connect(f).connect(g).connect(this.out());
    src.start(s); src.stop(s + dur + 0.02);
  },
  /* 콤보일수록 음이 높아짐 (터짐 최대 1.8배, 받기 최대 1.3배 — 받기는 원래 높은 소리라 귀가 따갑지 않게) */
  up(combo, max = 1.8) { return combo >= 3 ? Math.min(max, 1 + (combo - 2) * 0.08) : 1; },

  pop(t, { combo = 0 }) {            /* 화 덩어리 터짐: 말랑한 "뽁" */
    const k = this.up(combo);
    this.tone(t, { from: 260 * k, to: 720 * k, dur: 0.09, vol: 0.3 });
    this.tone(t, { from: 720 * k, to: 380 * k, dur: 0.08, vol: 0.12, delay: 0.06 });
  },
  catch(t, { combo = 0 }) {          /* 반짝이 받기: 맑은 "띵" */
    const k = this.up(combo, 1.3);
    this.tone(t, { type: 'triangle', from: 1320 * k, dur: 0.22, vol: 0.22 });
    this.tone(t, { from: 2640 * k, dur: 0.12, vol: 0.06 });
  },
  oops(t) {                          /* 잘못 받음: 낮고 짧은 "뿌웅" (혼내는 느낌 없이 가볍게) */
    this.tone(t, { type: 'triangle', from: 330, to: 180, dur: 0.18, vol: 0.2 });
  },
  get(t) {                           /* 구간 아이템 획득: 짧은 축하음 (도-미-솔-도) */
    [523, 659, 784, 1047].forEach((f, i) => this.tone(t, { type: 'triangle', from: f, dur: 0.18, vol: 0.18, delay: i * 0.08 }));
  },
  whoosh(t) {                        /* 쪽지 날아감: 가벼운 "휙" */
    this.noise(t, { dur: 0.45, from: 500, to: 2600, vol: 0.25, q: 0.8 });
  },
  dice(t) {                          /* 주사위: "또르르" 작은 두드림 */
    for (let i = 0; i < 6; i++) this.tone(t, { type: 'triangle', from: 900 - i * 60, dur: 0.04, vol: 0.12, delay: i * 0.09 });
    this.tone(t, { type: 'triangle', from: 660, dur: 0.15, vol: 0.15, delay: 0.6 });
  },
  dress(t) {                         /* 아이템 입히기: 부드러운 "쏙" */
    this.tone(t, { from: 480, to: 960, dur: 0.1, vol: 0.2 });
  },
  save(t) {                          /* 저장 완료: 반짝이는 "샤랑" */
    [1047, 1319, 1568, 2093].forEach((f, i) => this.tone(t, { type: 'sine', from: f, dur: 0.35, vol: 0.12, delay: i * 0.06 }));
    this.noise(t, { dur: 0.5, from: 4000, to: 8000, vol: 0.04, q: 2, delay: 0.05 });
  }
};
