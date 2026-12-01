/* src/assets 안의 이미지를 Vite가 모두 처리하게 하고, 'common/logo.svg' 같은 경로로 URL을 꺼내 씀.
   (아이템처럼 파일 이름을 조합해서 쓰는 이미지가 많아 import.meta.glob 사용) */
const files = import.meta.glob('../assets/**/*.{webp,png,svg}', { eager: true, query: '?url', import: 'default' });

export function asset(path) {
  const url = files['../assets/' + path];
  if (!url) console.warn('[asset] 파일 없음:', path);
  return url;
}
