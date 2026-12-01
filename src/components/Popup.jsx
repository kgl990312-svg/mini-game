import { useEffect, useRef } from 'react';

/* 팝업 (P02-S06 나가기 확인, P03-S02/S03 저장 완료)
   열릴 때 focusSelector 버튼으로 초점, Tab은 팝업 안에서만 돌고, Esc는 '계속하기'.
   닫히면 열기 전에 있던 곳으로 초점을 돌려줌 */
export default function Popup({ cardClass = '', focusSelector = 'button', onEscape, children }) {
  const cardRef = useRef(null);

  useEffect(() => {
    const returnTo = document.activeElement;
    const f = cardRef.current.querySelector(focusSelector);
    if (f) f.focus();
    return () => {
      if (returnTo && document.contains(returnTo)) returnTo.focus();
    };
  }, [focusSelector]);

  const onKeyDown = (e) => {
    if (e.key === 'Escape' && onEscape) onEscape();
    if (e.key === 'Tab') {
      const f = cardRef.current.querySelectorAll('button');
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  };

  return (
    <div className="popup" onKeyDown={onKeyDown}>
      <div
        ref={cardRef}
        className={'popup__card' + (cardClass ? ' ' + cardClass : '')}
        role="dialog"
        aria-modal="true"
        aria-labelledby="popup-text"
      >
        {children}
      </div>
    </div>
  );
}
