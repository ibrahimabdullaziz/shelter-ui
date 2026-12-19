import { useCallback, useEffect, useState } from "react";

/**
 * Seconds left until a deadline, ticking down once a second.
 * `start(seconds)` (re)starts it; `secondsLeft` is 0 when it isn't running.
 */
export function useCountdown(initialSeconds = 0) {
  const [deadline, setDeadline] = useState<number | null>(() =>
    initialSeconds > 0 ? Date.now() + initialSeconds * 1000 : null,
  );
  const [secondsLeft, setSecondsLeft] = useState(Math.max(0, initialSeconds));

  useEffect(() => {
    if (deadline === null) return;

    const tick = () => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0) setDeadline(null);
    };

    // Short interval so the display never lags a whole second behind.
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [deadline]);

  const start = useCallback((seconds: number) => {
    setSecondsLeft(Math.max(0, seconds));
    setDeadline(seconds > 0 ? Date.now() + seconds * 1000 : null);
  }, []);

  return { secondsLeft, running: secondsLeft > 0, start };
}
