"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import styles from "./sections.module.css";

export function Reveal({ children, immediate = false }: { children: ReactNode; immediate?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(immediate);

  useEffect(() => {
    if (immediate) return;
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }

    const narrow = window.matchMedia("(max-width: 800px)").matches;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShown(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0,
        // On a phone, wait until the block sits higher in the screen so the
        // cascade is visible instead of firing at the bottom edge.
        rootMargin: narrow ? "0px 0px -36% 0px" : "0px 0px -8% 0px",
      },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [immediate]);

  return (
    <div ref={ref} className={immediate ? undefined : shown ? styles.revealed : styles.pending}>
      {children}
    </div>
  );
}
