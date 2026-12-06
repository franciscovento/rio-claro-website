import { Fragment } from "react";
import { cx } from "../../lib/cx";
import { Icon, type IconName } from "../Icon/Icon";
import { Heading } from "../Heading/Heading";
import { Text } from "../Text/Text";
import { MediaImage, type MediaOverlay } from "../MediaImage/MediaImage";
import styles from "./Card.module.css";

export type CardVariant = "photo" | "overlay" | "icon" | "content" | "machine" | "panel";

export type CardProps = {
  variant?: CardVariant;
  title: string;
  description?: string;
  href?: string;
  imageSrc?: string;
  imageAlt?: string;
  overlay?: MediaOverlay;
  icon?: IconName;
  eyebrow?: string;
  actionLabel?: string;
  specs?: string;
  showSpecs?: boolean;
  ficha?: boolean;
  onDark?: boolean;
  /** sheet: maquinaria fleet card. fleet: home machine card. industry: industry caption. work: project card. brief: mission copy. */
  appearance?: "sheet" | "fleet" | "industry" | "work" | "executed" | "brief";
  className?: string;
};

function SpecIcon({ line, index }: { line: string; index: number }) {
  const lower = line.toLowerCase();
  const kind = lower.includes("peso")
    ? "weight"
    : lower.includes("capacidad") || lower.includes("balde")
      ? "volume"
      : lower.includes("potencia")
        ? "power"
        : (["power", "weight", "volume"] as const)[index % 3];

  if (kind === "weight") {
    return (
      <svg viewBox="0 0 21 21" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M10.5 3.5V12.5" />
        <path d="M6.5 9L10.5 13L14.5 9" />
        <path d="M4.5 16.5H16.5" />
      </svg>
    );
  }
  if (kind === "volume") {
    return (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M10 2.75L16.25 6.25V13.75L10 17.25L3.75 13.75V6.25L10 2.75Z" />
        <path d="M3.75 6.25L10 9.75L16.25 6.25" />
        <path d="M10 9.75V17.25" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.5" y="2.5" width="13" height="15" rx="1.5" />
      <path d="M10.5 6L7.5 10.5H10.5L9.5 14L12.5 9.5H9.5L10.5 6Z" />
    </svg>
  );
}

export function Card({
  variant = "photo",
  title,
  description,
  href,
  imageSrc,
  imageAlt = "",
  overlay = "none",
  icon,
  eyebrow,
  actionLabel,
  specs,
  showSpecs = true,
  ficha = false,
  onDark = false,
  appearance,
  className,
}: CardProps) {
  const specLines = specs?.split("\n").map((line) => line.trim()).filter(Boolean) ?? [];
  const fichaPayload = ficha
    ? JSON.stringify({ title, description, imageSrc, imageAlt, eyebrow, specs })
    : undefined;

  const inner = (
    <>
      {imageSrc && variant !== "icon" ? (
        <MediaImage
          src={imageSrc}
          alt={imageAlt}
          overlay={variant === "machine" || variant === "panel" ? "none" : overlay}
          aspect={variant === "overlay" || variant === "panel" ? "square" : variant === "machine" ? "wide" : "photo"}
          className={styles.media}
        />
      ) : null}
      {variant === "icon" && icon ? (
        <span className={styles.iconWrap}>
          <Icon name={icon} size="lg" />
        </span>
      ) : null}
      <div className={styles.body}>
        {eyebrow ? <span className={styles.eyebrow}>{eyebrow}</span> : null}
        {variant === "overlay" || variant === "panel" ? (
          <Heading as="h3" size="h4" tone="blanco">
            {title.split("\n").map((line, lineIndex) => (
              <Fragment key={`${lineIndex}-${line}`}>
                {lineIndex > 0 ? <br /> : null}
                {line}
              </Fragment>
            ))}
          </Heading>
        ) : (
          <Heading as="h3" size={variant === "machine" ? "h4" : "h5"} tone={onDark ? "blanco" : "azul"}>
            {title.split("\n").map((line, lineIndex) => (
              <Fragment key={`${lineIndex}-${line}`}>
                {lineIndex > 0 ? <br /> : null}
                {line}
              </Fragment>
            ))}
          </Heading>
        )}
        {description ? (
          <Text
            variant={variant === "overlay" || variant === "panel" ? "caption" : "muted"}
            tone={variant === "overlay" || onDark ? "blanco" : undefined}
          >
            {description}
          </Text>
        ) : null}
        {showSpecs && specLines.length > 0 ? (
          <ul className={styles.specs}>
            {specLines.map((line, lineIndex) => (
              <li key={line}>
                <span className={styles.specIcon} aria-hidden="true">
                  <SpecIcon line={line} index={lineIndex} />
                </span>
                <span>{line}</span>
              </li>
            ))}
          </ul>
        ) : null}
        {actionLabel ? <span className={styles.action}>{actionLabel}</span> : null}
      </div>
    </>
  );

  const classNames = cx(styles.card, styles[variant], appearance && styles[appearance], onDark && styles.onDark, className);

  if (href || ficha) {
    return (
      <a
        className={classNames}
        href={ficha ? "#ficha" : href}
        data-ficha={fichaPayload}
      >
        {inner}
      </a>
    );
  }

  return <article className={classNames}>{inner}</article>;
}
