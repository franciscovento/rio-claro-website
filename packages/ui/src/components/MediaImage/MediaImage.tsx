import type { CSSProperties } from "react";
import { cx } from "../../lib/cx";
import { Trajectory } from "../Trajectory/Trajectory";
import styles from "./MediaImage.module.css";

export type MediaOverlay = "none" | "trajectories" | "diagonal" | "scrim";
export type MediaAspect = "wide" | "photo" | "square" | "hero";

export type MediaImageProps = {
  src: string;
  alt: string;
  overlay?: MediaOverlay;
  aspect?: MediaAspect;
  className?: string;
};

export function MediaImage({
  src,
  alt,
  overlay = "none",
  aspect = "photo",
  className,
}: MediaImageProps) {
  const isPhoto = src.startsWith("placeholder:");

  return (
    <figure className={cx(styles.figure, styles[aspect], className)}>
      {isPhoto ? (
        <div
          className={cx(styles.photo, styles[src.replace("placeholder:", "")])}
          role="img"
          aria-label={alt}
        />
      ) : (
        <img className={styles.img} src={src} alt={alt} />
      )}
      {overlay !== "none" ? <div className={styles.scrim} /> : null}
      {overlay === "trajectories" ? (
        <Trajectory className={styles.overlayGraphic} variant="flow" />
      ) : null}
      {overlay === "diagonal" ? (
        <Trajectory className={styles.overlayGraphic} variant="diagonal" />
      ) : null}
    </figure>
  );
}

/** Branded landscape used when CMS media is not yet available. */
export function placeholderSrc(
  name: "territory" | "machinery" | "people" | "detail" = "territory",
): string {
  return `placeholder:${name}`;
}

export const PLACEHOLDER_STYLE: CSSProperties = {};
