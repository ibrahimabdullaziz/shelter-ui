import { motion } from "motion/react";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ease } from "../../lib/motion";

/**
 * Smoothly animates its height whenever its content changes size, e.g. when a
 * form is swapped for a success message. The inner padding keeps focus rings
 * from being clipped while the outer box hides overflow.
 */
export function AutoHeight({ children }: { children: ReactNode }) {
  const inner = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | "auto">("auto");

  useLayoutEffect(() => {
    const element = inner.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      setHeight(entry.borderBoxSize[0]?.blockSize ?? element.offsetHeight);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <motion.div
      initial={false}
      animate={{ height }}
      transition={{ duration: 0.35, ease: ease.out }}
      className="-m-1 overflow-hidden"
    >
      <div ref={inner} className="p-1">
        {children}
      </div>
    </motion.div>
  );
}
