/* 꾸민 말랑이를 768×768 PNG로 내려받기 */
import { DATA, Item, mallangImg } from '../data/data.js';

export function downloadPNG(mood, worn) {
  const srcs = [mallangImg(mood)];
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
