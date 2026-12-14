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
  /* 위로 문구는 친구처럼 짧게 (2026-12-14, 이전: '충분히 이해해'·'~도 괜찮아' 같은 상담 앱 말투)
     슬퍼요 질문 4개 (2026-12-01 결정) — 답할 때마다 아이템 1개 (상의 → 하의 → 신발 → 액세서리)
     2번 질문은 1번 답에 따라 바뀜. 위로는 세 줄: 3번 답 + 1·2번 답 조합 + 4번 답 (2026-12-01) */
  sad: {
    q1: {
      text: '오늘은 무슨 일이 있었나요?',
      options: [
        { id: 'fight', text: '싸웠어' },
        { id: 'scolded', text: '혼났어' },
        { id: 'worry', text: '걱정돼' },
        { id: 'tired', text: '힘들어' },
        { id: 'just', text: '그냥 슬퍼' }
      ]
    },
    q2: {
      fight: { text: '누구랑 싸웠나요?', options: ['친구', '가족', '연인', '직장 사람'],
        comfort: ['친구랑 싸우면 하루 종일 신경 쓰이지', '가족이랑 싸우면 집에 있기도 불편하지', '좋아하는 사람이라 더 속상했겠다', '매일 봐야 하는 사람이라 더 힘들지'] },
      scolded: { text: '누구한테 혼났나요?', options: ['부모님', '선생님', '상사', '기타'],
        comfort: ['부모님한테 혼나면 계속 마음 쓰이지', '선생님한테 혼나면 괜히 주눅 들지', '회사에서 혼나면 하루가 길지', '혼나고 나면 자꾸 생각나지'] },
      worry: { text: '무엇이 걱정되나요?', options: ['공부·성적', '일', '관계', '미래'],
        comfort: ['성적 생각하면 머리 아프지', '일 생각에 쉬어도 쉬는 것 같지 않지', '사람 일이 제일 어렵지', '앞으로 어떡하지 싶었구나'] },
      tired: { text: '무엇이 힘든가요?', options: ['일', '공부', '사람', '몸'],
        comfort: ['오늘 일 많았구나', '공부하느라 고생했어', '사람 상대하는 것도 힘들지', '몸이 힘들면 다 귀찮지'] },
      just: { text: '언제부터 슬펐나요?', options: ['오늘', '며칠 전', '오래전', '모르겠어'],
        comfort: ['그냥 그런 날 있어', '며칠째면 꽤 지쳤겠다', '오래 혼자 참았구나', '왜 그런지 몰라도 돼'] }
    },
    q3: { text: '지금 마음은 어때요?', options: ['속상해', '억울해', '외로워', '지쳤어'],
      comfort: ['속상했겠다', '진짜 억울했겠다', '혼자인 것 같았구나', '많이 지쳤지'] },
    q4: { text: '지금 가장 필요한 건 뭐예요?', options: ['위로', '휴식', '응원', '혼자만의 시간'],
      comfort: ['내가 옆에 있을게', '오늘은 그냥 푹 자자', '내가 응원할게!', '오늘은 혼자 조용히 쉬자'] }
  },
  /* 저장할 때 묻는 '지금 기분' (2026-12-14) — 기분이 풀렸는지 확인하려고. 답은 기분 기록에 함께 남김 (0 그대로 · 1 조금 · 2 많이)
     화나요·슬퍼요는 '나아졌나요', 좋아요는 '더 커졌나요' */
  after: {
    question: { angry: '지금 기분은 좀 나아졌나요?', happy: '좋은 기분이 더 커졌나요?', sad: '지금 기분은 좀 나아졌나요?' },
    better: { options: ['그대로예요', '조금 나아졌어요', '많이 나아졌어요'], short: ['그대로', '조금 나아짐', '많이 나아짐'] },
    bigger: { options: ['그대로예요', '조금 커졌어요', '많이 커졌어요'], short: ['그대로', '조금 커짐', '많이 커짐'] }
  },
  game: {
    segmentSeconds: 10,
    rerollSpecialRate: 0.3,   /* 다시 뽑기에서 특별 아이템이 나올 확률 */
    /* 콤보 미션 (2026-12-02 결정): 게임 전체에서 최고 콤보 5 이상이면 성공 → 주사위 2~3, 실패하면 응원 주사위 1 */
    missionCombo: 5,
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

/* 슬퍼요 질문: step(0~3)과 지금까지의 답으로 질문·버튼을 만듦. answers = [1번 id, 2번 번호, 3번 번호, 4번 번호] */
export function sadQuestion(step, answers) {
  const q = DATA.sad;
  if (step === 0) return { text: q.q1.text, options: q.q1.options.map((o) => o.text) };
  if (step === 1) return q.q2[answers[0]];
  return step === 2 ? q.q3 : q.q4;
}

/* 슬퍼요 위로 세 줄: [3번 답(지금 마음)을 알아주는 말, 1·2번 답에 맞춘 말, 4번 답에 맞춘 말] */
export function sadComfort(answers) {
  return [DATA.sad.q3.comfort[answers[2]], DATA.sad.q2[answers[0]].comfort[answers[1]], DATA.sad.q4.comfort[answers[3]]];
}

/* 감정 아이템: 칸마다 3개 중 무작위 1개 */
export function randomItem(mood, slot) {
  return `${mood}_${slot}_${1 + Math.floor(Math.random() * 3)}`;
}

/* 다시 뽑기 (2026-12-01, 이전: 주사위 수만큼 특별 아이템):
   그 칸에서 아직 안 받은 아이템 하나. 30% 확률로 특별 아이템, 나머지는 그 기분 아이템.
   한쪽이 다 떨어지면 다른 쪽에서, 둘 다 없으면 null */
export function drawReroll(mood, slot, owned) {
  const left = (kind) => [1, 2, 3].map((n) => `${kind}_${slot}_${n}`).filter((id) => !owned.includes(id));
  const moodLeft = left(mood), specialLeft = left('special');
  let from = Math.random() < DATA.game.rerollSpecialRate ? specialLeft : moodLeft;
  if (!from.length) from = from === specialLeft ? moodLeft : specialLeft;
  return from.length ? from[Math.floor(Math.random() * from.length)] : null;
}
export const rerollLeft = (mood, slot, owned) =>
  [mood, 'special'].flatMap((k) => [1, 2, 3].map((n) => `${k}_${slot}_${n}`)).filter((id) => !owned.includes(id)).length;

/* '지금 기분' 답 문구: 좋아요는 '커졌어요', 나머지는 '나아졌어요' */
export const afterText = (mood) => (mood === 'happy' ? DATA.after.bigger : DATA.after.better);

/* 받침이 있으면 앞의 말, 없으면 뒤의 말: josa('재킷', '이', '가') → '이' */
export const josa = (word, withFinal, without) => ((word.charCodeAt(word.length - 1) - 0xac00) % 28 ? withFinal : without);

/* 그려진 요소의 CSS 애니메이션을 처음부터 다시 재생 */
export function restartClass(el, cls) {
  if (!el) return;
  el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
}
