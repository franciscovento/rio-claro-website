import type { CSSProperties } from "react";
import { cx } from "../../lib/cx";
import styles from "./Trajectory.module.css";

export type TrajectoryVariant = "flow" | "diagonal" | "pattern";

export type TrajectoryProps = {
  variant?: TrajectoryVariant;
  className?: string;
  /** Optional opacity 0–1 for overlaying photography */
  opacity?: number;
};

export function Trajectory({
  variant = "flow",
  className,
  opacity = 1,
}: TrajectoryProps) {
  const style = { "--rc-traj-opacity": opacity } as CSSProperties;

  if (variant === "diagonal") {
    return (
      <div className={cx(styles.diagonal, className)} style={style} aria-hidden>
        <span className={styles.barNaranjo} />
        <span className={styles.barLima} />
      </div>
    );
  }

  if (variant === "pattern") {
    return (
      <svg
        className={cx(styles.svg, styles.pattern, className)}
        viewBox="0 0 400 240"
        preserveAspectRatio="none"
        aria-hidden
        style={style}
      >
        <path
          d="M-20 200 C 40 180, 80 40, 160 50 C 250 62, 280 160, 420 90"
          className={styles.strokeGrafito}
        />
        <path
          d="M-20 220 C 60 210, 110 70, 190 80 C 270 92, 310 170, 420 120"
          className={styles.strokeNaranjo}
        />
        <path
          d="M-20 236 C 80 230, 140 100, 230 110 C 300 120, 330 190, 420 150"
          className={styles.strokeLima}
        />
      </svg>
    );
  }

  return (
    <svg
      className={cx(styles.svg, styles.flow, className)}
      viewBox="0 0 800 420"
      preserveAspectRatio="none"
      aria-hidden
      style={style}
    >
      <path
        d="M-40 360 C 120 340, 180 80, 360 90 C 560 102, 620 280, 860 140"
        className={styles.strokeGrafito}
      />
      <path
        d="M-40 390 C 150 370, 230 120, 400 130 C 580 142, 660 300, 860 180"
        className={styles.strokeNaranjo}
      />
      <path
        d="M-40 410 C 180 400, 270 160, 450 150 C 620 140, 700 320, 860 220"
        className={styles.strokeLima}
      />
    </svg>
  );
}
