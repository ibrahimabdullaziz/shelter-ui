import type { ReactNode } from "react";

interface PageTransitionProps {
  children: ReactNode;
  className?: string;
}

/**
 * @deprecated Route animation now lives in `AnimatedOutlet`. This is a plain
 * pass-through kept until each page is rebuilt (redesign Phase 4), then deleted.
 */
export function PageTransition({ children, className }: PageTransitionProps) {
  return (
    <div className={className} style={{ display: "contents" }}>
      {children}
    </div>
  );
}
