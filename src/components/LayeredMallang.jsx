import { DATA, Item, mallangImg } from '../data/data.js';

/* 말랑이 + 아이템을 겹쳐 그림. 768 캔버스에서 가로 40~728, 세로 0~768을 보여 줌 */
export default function LayeredMallang({ mood, worn, width, alt = '꾸민 말랑이', className = '' }) {
  const k = width / 688;
  const size = Math.round(768 * k);
  const srcs = [mallangImg(mood)];
  DATA.layerOrder.forEach((s) => { if (worn[s]) srcs.push(Item.full(worn[s])); });

  return (
    <div
      className={'layered' + (className ? ' ' + className : '')}
      style={{ width: width + 'px', height: size + 'px' }}
      role="img"
      aria-label={alt}
    >
      {srcs.map((src) => (
        <img key={src} src={src} alt="" style={{ width: size + 'px', left: Math.round(-40 * k) + 'px' }} />
      ))}
    </div>
  );
}
