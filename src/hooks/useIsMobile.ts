import { useSyncExternalStore } from "react";

// 920px 미만이면 기기 프레임 없이 전체 화면으로 보여준다
const MOBILE_QUERY = "(max-width: 919px)";

const subscribe = (onChange: () => void) => {
  const mql = window.matchMedia(MOBILE_QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
};

const getSnapshot = () => window.matchMedia(MOBILE_QUERY).matches;

export const useIsMobile = () => useSyncExternalStore(subscribe, getSnapshot);
