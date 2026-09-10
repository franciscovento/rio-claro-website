import { cx } from "../../lib/cx";
import styles from "./Logo.module.css";

export type LogoProps = {
  tone?: "light" | "dark";
  compact?: boolean;
  className?: string;
};

export function Logo({ tone = "dark", compact = false, className }: LogoProps) {
  return (
    <span className={cx(styles.logo, styles[tone], className)}>
      <span className={styles.primary}>Río Claro</span>
      {compact ? null : <span className={styles.secondary}>Maquinarias</span>}
    </span>
  );
}
