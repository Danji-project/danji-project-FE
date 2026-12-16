import { useEffect, useRef } from "react";

// 감시 요소가 화면에 들어오면 onReach 호출 (무한 스크롤). enabled가 false면 멈춘다
export const useInfiniteScroll = <T extends Element>(onReach: () => void, enabled: boolean) => {
  const ref = useRef<T>(null);
  const onReachRef = useRef(onReach);

  useEffect(() => {
    onReachRef.current = onReach;
  });

  useEffect(() => {
    const target = ref.current;
    if (!target || !enabled) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) onReachRef.current();
      },
      { rootMargin: "200px 0px" }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [enabled]);

  return ref;
};
