import { animate, useMotionValue, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

interface AnimatedNumberProps {
  value: number;
  format?: (value: number) => string;
  className?: string;
}

/** Counts from the previous value to the new one (e.g. a booking total). */
export function AnimatedNumber({
  value,
  format = (latest) => Math.round(latest).toLocaleString(),
  className,
}: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const motionValue = useMotionValue(value);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const render = (latest: number) => {
      if (ref.current) ref.current.textContent = format(Math.round(latest * 100) / 100);
    };
    if (reduceMotion) {
      motionValue.set(value);
      render(value);
      return;
    }
    const controls = animate(motionValue, value, {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: render,
    });
    return () => controls.stop();
  }, [value, format, motionValue, reduceMotion]);

  return (
    <span ref={ref} className={className}>
      {format(value)}
    </span>
  );
}
