import { cx } from "../../lib/cx";
import markDark from "./logo-dark.png";
import markLight from "./logo-light.png";
import styles from "./Logo.module.css";

export type LogoProps = {
  tone?: "light" | "dark";
  compact?: boolean;
  className?: string;
};

function assetSrc(asset: string | { src: string }) {
  return typeof asset === "string" ? asset : asset.src;
}

export function Logo({ tone = "dark", compact = false, className }: LogoProps) {
  const src = tone === "light" ? markLight : markDark;
  return (
    <span className={cx(styles.logo, compact && styles.compact, className)}>
      <img src={assetSrc(src)} alt="Río Claro Maquinarias" />
    </span>
  );
}
