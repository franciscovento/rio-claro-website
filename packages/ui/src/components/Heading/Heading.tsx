import type { ReactNode } from "react";
import { cx } from "../../lib/cx";
import styles from "./Heading.module.css";

export type HeadingLevel = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
export type HeadingSize = "display" | "h1" | "h2" | "h3" | "h4" | "h5";
export type HeadingTone = "grafito" | "blanco" | "azul";

export type HeadingProps = {
  as?: HeadingLevel;
  size?: HeadingSize;
  tone?: HeadingTone;
  /** Last line or phrase rendered in Naranjo máquina */
  accent?: string;
  className?: string;
  children: ReactNode;
};

export function Heading({
  as: Tag = "h2",
  size,
  tone = "grafito",
  accent,
  className,
  children,
}: HeadingProps) {
  const visual = size ?? Tag;

  return (
    <Tag className={cx(styles.heading, styles[visual], styles[tone], className)}>
      {children}
      {accent ? (
        <>
          {children ? " " : null}
          <span className={styles.accent}>{accent}</span>
        </>
      ) : null}
    </Tag>
  );
}
