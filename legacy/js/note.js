/* 슬퍼요 — 쪽지를 위로 밀어 날려 보내기 (조작 한 번) */
App.hooks.note = {
  enter() {
    const paper = document.getElementById('note-paper');
    paper.classList.remove('is-flying');
    paper.style.transform = 'rotate(-6deg)';
    paper.style.transition = '';
    let startY = null, dy = 0, sent = false;
    const send = () => {
      if (sent) return; sent = true;
      DATA.slots.forEach((s) => App.pickItem(s));   /* 칸마다 1개, 위로 아이템 4개 */
      paper.classList.add('is-flying');
      Sound.play('whoosh');
      paper.style.transform = 'translateY(-520px) rotate(-14deg) scale(.7)';
      setTimeout(() => App.go('result'), 620);
    };
    paper.onpointerdown = (e) => { startY = e.clientY; dy = 0; paper.setPointerCapture(e.pointerId); paper.style.transition = 'none'; };
    paper.onpointermove = (e) => {
      if (startY === null || sent) return;
      dy = Math.min(0, e.clientY - startY);
      paper.style.transform = `translateY(${dy}px) rotate(-6deg)`;
    };
    paper.onpointerup = paper.onpointercancel = () => {
      if (startY === null) return;
      startY = null; paper.style.transition = '';
      if (dy < -80) send();
      else paper.style.transform = 'rotate(-6deg)';
    };
    /* 키보드·스크린리더: 눌러서 날려 보내기 */
    paper.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); send(); } };
  }
};
