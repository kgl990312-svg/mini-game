/* P03 꾸미기 — 칸 선택, 입기·벗기기, 저장 */
const Decorate = {
  slot: 'top',
  render(animate) {
    const st = App.state;
    const holder = document.getElementById('decorate-mallang');
    holder.innerHTML = '';
    const m = layeredMallang(st.mood, st.worn, 270, '꾸미고 있는 말랑이');
    if (animate) m.classList.add('is-dress');
    holder.appendChild(m);

    document.getElementById('decorate-tabs').innerHTML = DATA.slots.map((s) =>
      `<button class="tab" data-slot="${s}" aria-pressed="${s === this.slot}">${DATA.slotLabel[s]}</button>`).join('');

    const ids = [st.items[this.slot]].concat(st.specials.filter((id) => Item.slot(id) === this.slot));
    document.getElementById('decorate-list').innerHTML = ids.map((id) => {
      const worn = st.worn[this.slot] === id, sp = Item.isSpecial(id);
      return `<button class="list-card${sp ? ' list-card--special' : ''}" data-item="${id}" aria-pressed="${worn}">
        ${worn ? `<span class="list-card__check">${ICON.check}</span>` : ''}
        ${sp ? '<span class="list-card__star" aria-hidden="true">✦</span>' : ''}
        <img src="${Item.icon(id)}" alt="">${Item.name(id)}${sp ? '<span class="sr-only"> (특별 아이템)</span>' : ''}
      </button>`;
    }).join('');
  }
};

App.hooks.decorate = {
  enter() {
    Decorate.slot = 'top';            /* 처음 선택된 칸은 상의 */
    Decorate.render(false);
    document.getElementById('decorate-tabs').onclick = (e) => {
      const b = e.target.closest('[data-slot]'); if (!b) return;
      Decorate.slot = b.dataset.slot; Decorate.render(false);
      document.querySelector(`[data-slot="${Decorate.slot}"]`).focus();
    };
    document.getElementById('decorate-list').onclick = (e) => {
      const b = e.target.closest('[data-item]'); if (!b) return;
      const id = b.dataset.item, worn = App.state.worn;
      worn[Decorate.slot] = worn[Decorate.slot] === id ? null : id;   /* 다시 누르면 벗겨짐 */
      Decorate.render(worn[Decorate.slot] !== null);
      if (worn[Decorate.slot] !== null) Sound.play('dress');
      const again = document.querySelector(`[data-item="${id}"]`); if (again) again.focus();
    };
    document.getElementById('decorate-save').onclick = (e) => save(e.currentTarget);
  }
};

/* 저장: PNG 다운로드 + 이 기기(localStorage)에 기록 */
function save(btn) {
  const st = App.state;
  btn.classList.remove('is-sparkle'); void btn.offsetWidth; btn.classList.add('is-sparkle');
  Records.add({ ts: Date.now(), mood: st.mood, worn: Object.assign({}, st.worn) });
  downloadPNG(st.mood, st.worn);
  setTimeout(() => {
    Sound.play('save');
    App.openPopup(`<div id="saved-mallang"></div>
      <p class="popup__saved-title" id="popup-text">저장 완료</p>
      <div class="popup__stack">
        <button class="btn btn--primary btn--popup" data-popup="records">기분 기록 보기</button>
        <button class="btn btn--secondary btn--popup" data-popup="home">처음으로</button>
      </div>`, (act) => App.go(act), '[data-popup="records"]', 'popup__card--saved');
    document.getElementById('saved-mallang').appendChild(layeredMallang(st.mood, st.worn, 120, '저장한 말랑이'));
  }, 350);
}

function downloadPNG(mood, worn) {
  const srcs = [`src/assets/common/mallang/mallang_${mood}.png`];
  DATA.layerOrder.forEach((s) => { if (worn[s]) srcs.push(Item.full(worn[s])); });
  Promise.all(srcs.map((src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; })))
    .then((imgs) => {
      const c = document.createElement('canvas'); c.width = 768; c.height = 768;
      const g = c.getContext('2d');
      g.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-bg').trim();
      g.fillRect(0, 0, 768, 768);
      imgs.forEach((i) => g.drawImage(i, 0, 0, 768, 768));
      const d = new Date(), pad = (n) => String(n).padStart(2, '0');
      const a = document.createElement('a');
      a.download = `gibunmallang-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.png`;
      a.href = c.toDataURL('image/png');
      a.click();
    })
    .catch(() => {});
}
