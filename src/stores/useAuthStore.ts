import { create } from "zustand";

const LOGGED_IN_KEY = "isLoggedIn";

// 로그인 여부 (인증 자체는 쿠키). 헤더·라우트 가드 등 여러 곳에서 공유
interface AuthState {
  isLoggedIn: boolean;
  setLoggedIn: (isLoggedIn: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isLoggedIn: localStorage.getItem(LOGGED_IN_KEY) === "true",
  setLoggedIn: (isLoggedIn) => {
    if (isLoggedIn) localStorage.setItem(LOGGED_IN_KEY, "true");
    else localStorage.removeItem(LOGGED_IN_KEY);
    set({ isLoggedIn });
  },
}));
