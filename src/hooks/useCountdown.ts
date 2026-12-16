import { useCallback, useEffect, useState } from "react";

// 초 단위 카운트다운 (인증번호 유효시간 등). start()로 시작·재시작
export const useCountdown = (seconds: number) => {
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    if (remaining <= 0) return;
    const timer = setTimeout(() => setRemaining((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [remaining]);

  const start = useCallback(() => setRemaining(seconds), [seconds]);
  const stop = useCallback(() => setRemaining(0), []);

  const label = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`;

  return { remaining, label, isRunning: remaining > 0, start, stop };
};
