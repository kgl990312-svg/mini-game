import { createContext, useContext } from 'react';

/* 화면 전환·소리·진행 상태를 모든 화면에서 꺼내 쓰기 위한 컨텍스트 (값은 App.jsx에서 채움) */
export const AppContext = createContext(null);

export function useApp() {
  return useContext(AppContext);
}
