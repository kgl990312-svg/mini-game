/* 화면 하나. tone: home | mood (기분 색 바탕) | cream
   화면이 바뀔 때마다 새로 그려지므로 is-entering(나타나기) 애니메이션이 매번 재생됨.
   tabIndex -1: 화면이 바뀌면 App이 이 화면으로 초점을 옮겨 스크린리더가 새 화면을 읽게 함 */
export default function View({ name, tone, label, children }) {
  return (
    <section className={`view view--${tone} is-entering`} data-view={name} aria-label={label} tabIndex={-1}>
      {children}
    </section>
  );
}
