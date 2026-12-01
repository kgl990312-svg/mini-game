import { DATA, Item } from '../data/data.js';

/* 결과 화면의 아이템 카드 (small = 슬퍼요 결과용 작은 카드) */
export default function ItemCard({ id, small = false, delay = 0 }) {
  const sp = Item.isSpecial(id);
  const cls = 'item-card' + (small ? ' item-card--sm' : '') + (sp ? ' item-card--special' : '') + ' is-appear';
  return (
    <div className={cls} style={{ animationDelay: delay + 'ms' }}>
      {sp && <span className="item-card__star" aria-hidden="true">✦</span>}
      <div className="item-card__box"><img src={Item.icon(id)} alt="" /></div>
      <span className="item-card__slot">{DATA.slotLabel[Item.slot(id)]}</span>
      <span className="item-card__name">{Item.name(id)}</span>
    </div>
  );
}
