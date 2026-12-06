"use client";

import { useRef } from "react";
import type { ReactNode } from "react";
import styles from "./CardScroller.module.css";

export type CardScrollerProps = {
  children: ReactNode;
  label?: string;
};

export function CardScroller({ children, label = "Equipos" }: CardScrollerProps) {
  const track = useRef<HTMLDivElement>(null);

  function move(direction: number) {
    const node = track.current;
    if (!node) return;
    node.scrollBy({
      left: direction * Math.max(node.clientWidth * 0.8, 280),
      behavior: "smooth",
    });
  }

  return (
    <div className={styles.scroller}>
      <div className={styles.controls}>
        <button type="button" onClick={() => move(-1)} aria-label={`${label}: anterior`}>
          ←
        </button>
        <button type="button" onClick={() => move(1)} aria-label={`${label}: siguiente`}>
          →
        </button>
      </div>
      <div ref={track} className={styles.track}>
        {children}
      </div>
    </div>
  );
}
