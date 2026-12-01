/* ─────────────────────────────────────────────
   모바일·태블릿 전용 (1024px 이하)
   아이폰 사파리는 터치 감지가 없으면 누르는 순간 효과(:active)를 보여주지 않음.
   1024px 이하일 때만 빈 터치 감지를 붙여 mobile.css의 눌림 효과가 보이게 함.
   데스크톱(1025px 이상)에는 붙이지 않음.
   ───────────────────────────────────────────── */
export function setupMobileTouch() {
  const mq = window.matchMedia('(max-width: 1024px)');
  const noop = () => {};
  const apply = () => {
    if (mq.matches) document.addEventListener('touchstart', noop, { passive: true });
    else document.removeEventListener('touchstart', noop, { passive: true });
  };
  apply();
  if (mq.addEventListener) mq.addEventListener('change', apply);
}
