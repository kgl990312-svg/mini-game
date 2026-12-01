/* 화면에서 쓰는 SVG 아이콘 */

export function ExitIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

export function SoundOffIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 5 6 9H3v6h3l5 4V5z" /><path d="m22 9-6 6" /><path d="m16 9 6 6" />
    </svg>
  );
}

export function SoundOnIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 5 6 9H3v6h3l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.5 5.5a9 9 0 0 1 0 13" />
    </svg>
  );
}

export function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export function CalendarIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="5" width="16" height="16" rx="3" /><path d="M8 3v4M16 3v4M4 10h16" />
    </svg>
  );
}

/* 홈 기분 버튼의 얼굴 */
export function MoodFace({ mood }) {
  const ink = '#3D2C29';
  if (mood === 'angry') return (
    <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
      <circle cx="22" cy="22" r="19" fill="#F07A6E" />
      <path d="M12 15l7 3M32 15l-7 3" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="16" cy="22" r="2.4" fill={ink} /><circle cx="28" cy="22" r="2.4" fill={ink} />
      <path d="M17 31q5-4 10 0" stroke={ink} strokeWidth="2.4" fill="none" strokeLinecap="round" />
    </svg>
  );
  if (mood === 'happy') return (
    <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
      <circle cx="22" cy="22" r="19" fill="#F6CD52" />
      <path d="M13 20q3-4 6 0M25 20q3-4 6 0" stroke={ink} strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M15 26q7 7 14 0" stroke={ink} strokeWidth="2.4" fill="#F08C7E" strokeLinecap="round" />
    </svg>
  );
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
      <circle cx="22" cy="22" r="19" fill="#86C2EC" />
      <path d="M12 18l6-2M32 18l-6-2" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="16" cy="23" r="2.4" fill={ink} /><circle cx="28" cy="23" r="2.4" fill={ink} />
      <path d="M17 32q5-3 10 0" stroke={ink} strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M14 27q-1 3 1 4q2-1 1-4z" fill="#FFFFFF" opacity=".9" />
    </svg>
  );
}
