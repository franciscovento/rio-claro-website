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
      viewBox="0 0 1440 743"
      preserveAspectRatio="xMaxYMax meet"
      aria-hidden
      style={style}
    >
      <g className={styles.strokeWhite}>
        <path
          transform="translate(817 444)"
          d="M623.847 1.00001C604.495 1.65076 558.086 5.78205 520.477 23.819C483.455 41.5744 452.21 72.3209 430.243 94.785C415.834 109.52 384.665 142.59 337.017 185.643C307.396 212.407 285.683 222.891 256.65 232.926C205.647 250.555 162.089 255.033 134.414 260.826C56.418 282.212 37.5533 286.374 20.4297 291.883C12.7051 294.626 6.94004 297.262 1.00024 299.978"
        />
        <path
          transform="translate(923 470)"
          d="M554.142 1C552.124 1 542.938 1 526.126 1.88612C508.347 2.82317 483.408 14.4155 420.125 53.9486C371.878 84.0888 294.376 140.124 244.518 173.86C194.661 207.595 175.692 218.723 158.2 227.575C140.709 236.428 125.27 242.67 99.437 249.978C73.6037 257.285 37.8438 265.471 1.00022 273.904"
        />
        <path
          transform="translate(1002 527)"
          d="M468.53 1C449.267 1.22737 405.157 2.88088 375.207 14.5811C350.515 24.2276 307.942 44.8783 279.79 59.3797C251.638 73.8812 239.554 82.4957 210.71 104.577C181.866 126.658 136.626 161.945 111.192 180.99C71.1061 211.007 42.335 214.894 25.8312 218.029C21.1458 219.038 15.7782 220.516 11.4872 221.891C7.19614 223.267 4.14444 224.495 1.00027 225.761"
        />
        <path
          transform="translate(1010 541)"
          d="M458.822 1C441.931 1.37126 394.988 4.27553 367.451 12.121C345.814 18.2854 320.993 34.1124 298.888 48.1503C285.914 56.3891 258.076 77.4223 203.141 117.015C172.407 139.167 137.248 167.375 110.033 187.005C64.9672 217.31 38.4556 231.016 22.6942 235.486C15.0515 237.248 8.13063 237.984 1.00008 238.741"
        />
      </g>
    </svg>
  );
}
