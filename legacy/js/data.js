/* 기분말랑 데이터 — PROJECT_CONTEXT.md 3번, 6번 표 그대로 */
const DATA = {
  moods: {
    angry: { label: '화나요', result: '화를 다 터뜨렸어요!', guide: '화난 구름을 톡톡 눌러<br>터뜨려요' },
    happy: { label: '좋아요', result: '좋은 기분을 가득 모았어요!', guide: '반짝이만 골라<br>바구니에 담아요' },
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
    angry: { rateStart: 1, rateEnd: 3, lifeSeconds: 3, comboFrom: 3 },
    happy: { rateStart: 1, rateEnd: 2, fallSeconds: 3, comboFrom: 3, targetStart: 0.7, targetEnd: 0.5 }
  }
};

/* item id: "angry_top_1" → 파일, 이름 */
const Item = {
  name(id) {
    const m = id.match(/^(.+)_(\d)$/);
    return DATA.itemNames[m[1]][Number(m[2]) - 1];
  },
  slot(id) { return id.split('_')[1]; },
  isSpecial(id) { return id.startsWith('special_'); },
  full(id) { return 'src/assets/common/items/item_' + id + '.png'; },
  icon(id) { return 'src/assets/common/items-icon/item_' + id + '.png'; }
};
