/* 기분말랑 데이터 — PROJECT_CONTEXT.md 3번, 6번 표 그대로 */
import { asset } from '../lib/assets.js';

export const DATA = {
  moods: {
    angry: { label: '화나요', result: '화를 다 터뜨렸어요!', guide: ['화난 말랑이를', '톡톡 눌러요'] },
    happy: { label: '좋아요', result: '좋은 기분을 가득 모았어요!', guide: ['구간마다 정해진 것만', '바구니에 담아요'] },
    sad:   { label: '슬퍼요', result: '쪽지를 날려 보냈어요' }
  },
  slots: ['top', 'bottom', 'shoes', 'acc'],
  slotLabel: { top: '상의', bottom: '하의', shoes: '신발', acc: '액세서리' },
  /* 겹치는 순서 (아래 → 위): 말랑이 → 하의 → 상의 → 신발 → 액세서리 */
  layerOrder: ['bottom', 'top', 'shoes', 'acc'],
  itemNames: {
    angry_top: ['산들바람 티셔츠', '물방울 민소매', '얼음 조끼'],
    angry_bottom: ['파도 반바지', '민트 체크 반바지', '물결 긴바지'],
    angry_shoes: ['얼음 슬리퍼', '물방울 장화', '바람개비 운동화'],
    angry_acc: ['펑 불꽃 머리띠', '선풍기 머리핀', '아이스크림 모자'],
    happy_top: ['반짝이 재킷', '리본 블라우스', '색종이 티셔츠'],
    happy_bottom: ['무지개 바지', '별사탕 치마', '폭죽 반바지'],
    happy_shoes: ['통통 점프 운동화', '반짝 구두', '별 샌들'],
    happy_acc: ['별 왕관', '고깔 파티모자', '색종이 리본핀'],
    sad_top: ['구름 후드', '편지봉투 니트', '포근 가디건'],
    sad_bottom: ['말랑 수면바지', '구름 치마', '쪽지 주머니 반바지'],
    sad_shoes: ['포근 털슬리퍼', '털방울 부츠', '니트 덧신'],
    sad_acc: ['종이비행기 머리핀', '털 귀마개', '별 수면모자'],
    special_top: ['오로라 재킷', '은하수 망토', '진주 블라우스'],
    special_bottom: ['오로라 치마', '은하수 바지', '진주 반바지'],
    special_shoes: ['오로라 부츠', '은하수 운동화', '진주 구두'],
    special_acc: ['오로라 리본', '은하수 별 머리띠', '진주 티아라']
  },
  worries: [
    { text: '친구랑 싸웠어', comfort: '많이 서운했겠다' },
    { text: '부모님께 혼났어', comfort: '오늘 마음이 많이 무거웠지' },
    { text: '공부·성적이 걱정돼', comfort: '걱정되는 마음, 충분히 이해해' },
    { text: '상사한테 혼났어', comfort: '오늘 정말 속상했겠다' },
    { text: '일이 너무 힘들어', comfort: '오늘 하루 정말 고생 많았어' },
    { text: '연인이랑 다퉜어', comfort: '마음이 많이 복잡했겠다' },
    { text: '그냥 슬퍼요', comfort: '이유가 없어도 슬플 수 있어' }
  ],
  game: {
    segmentSeconds: 10,
    /* 화나요: 콤보 3부터 콤보 타임 — 세 말랑이가 섞여 나옴(화난 말랑이 50%), 1.5배 빨라지고 2초 만에 사라짐, 화난 말랑이 +2점 (2026-12-01 결정) */
    angry: { rateStart: 1, rateEnd: 3, lifeSeconds: 3, comboFrom: 3, comboRateBoost: 1.5, comboLifeSeconds: 2, comboAngryRate: 0.5, comboScore: 2 },
    happy: {
      rateStart: 1, rateEnd: 2, fallSeconds: 3, comboFrom: 3, targetStart: 0.7, targetEnd: 0.5,
      introSeconds: 1.2,   /* 구간 시작 안내가 떠 있는 동안은 아무것도 떨어지지 않음 */
      /* 구간마다 받을 것 (2026-12-01 결정). 나머지 셋은 피할 것 */
      targets: { top: 'sparkle', bottom: 'firework', shoes: 'confetti', acc: 'candy' }
    }
  }
};

/* 좋아요 게임에서 떨어지는 것: 이름과 '을/를' */
export const HAPPY_OBJ = {
  sparkle: { name: '반짝이', obj: '반짝이를' },
  firework: { name: '폭죽', obj: '폭죽을' },
  confetti: { name: '색종이', obj: '색종이를' },
  candy: { name: '별사탕', obj: '별사탕을' }
};
export const happyObjImg = (kind) => asset(`P02/trim/obj_happy_${kind}.webp`);

/* item id: "angry_top_1" → 파일, 이름 */
export const Item = {
  name(id) {
    const m = id.match(/^(.+)_(\d)$/);
    return DATA.itemNames[m[1]][Number(m[2]) - 1];
  },
  slot(id) { return id.split('_')[1]; },
  isSpecial(id) { return id.startsWith('special_'); },
  full(id) { return asset(`common/items/item_${id}.webp`); },
  icon(id) { return asset(`common/items-icon/item_${id}.webp`); }
};

export const mallangImg = (mood) => asset(`common/mallang/mallang_${mood}.webp`);
export const mallangTrimImg = (mood) => asset(`common/mallang-trim/mallang_${mood}.webp`);

/* 감정 아이템: 칸마다 3개 중 무작위 1개 */
export function randomItem(mood, slot) {
  return `${mood}_${slot}_${1 + Math.floor(Math.random() * 3)}`;
}

/* 특별 아이템: n개(1~3), 같은 것은 나오지 않음 */
export function randomSpecials(n) {
  const all = [];
  DATA.slots.forEach((s) => { for (let i = 1; i <= 3; i++) all.push(`special_${s}_${i}`); });
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  return all.slice(0, Math.max(1, Math.min(3, n)));
}

/* 그려진 요소의 CSS 애니메이션을 처음부터 다시 재생 */
export function restartClass(el, cls) {
  if (!el) return;
  el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
}
