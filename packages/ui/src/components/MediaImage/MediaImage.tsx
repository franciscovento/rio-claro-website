import type { CSSProperties } from "react";
import { cx } from "../../lib/cx";
import { Trajectory } from "../Trajectory/Trajectory";
import { BackgroundVideo } from "./BackgroundVideo";
import styles from "./MediaImage.module.css";

export type MediaOverlay = "none" | "trajectories" | "diagonal" | "scrim";
export type MediaAspect = "wide" | "photo" | "square" | "hero";

export type MediaImageProps = {
  src: string;
  alt: string;
  overlay?: MediaOverlay;
  aspect?: MediaAspect;
  className?: string;
  /** Muted looping backdrop. The still image stays underneath as the poster. */
  videoSrc?: string;
  /** Preload and play immediately instead of waiting until the frame is near the viewport. */
  videoPriority?: boolean;
};

export function MediaImage({
  src,
  alt,
  overlay = "none",
  aspect = "photo",
  className,
  videoSrc,
  videoPriority = false,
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
      {videoSrc ? (
        <BackgroundVideo
          src={videoSrc}
          poster={isPhoto ? undefined : src}
          priority={videoPriority}
          className={styles.video}
        />
      ) : null}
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
