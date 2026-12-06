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
              <span key={line}>
                {lineIndex > 0 ? <br /> : null}
                {line}
              </span>
            ))}
          </Heading>
        ) : (
          <Heading as="h3" size={variant === "machine" ? "h4" : "h5"} tone={onDark ? "blanco" : "azul"}>
            {title.split("\n").map((line, lineIndex) => (
              <span key={line}>
                {lineIndex > 0 ? <br /> : null}
                {line}
              </span>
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
            {specLines.map((line) => (
              <li key={line}>{line}</li>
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
