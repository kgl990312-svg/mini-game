import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/* base './' — GitHub Pages 하위 경로(/저장소이름/)에서도 그대로 열리도록 상대 경로로 빌드 */
export default defineConfig({
  plugins: [react()],
  base: './'
});
