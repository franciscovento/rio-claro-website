import { cx } from "../../lib/cx";
import { Icon, type IconName } from "../Icon/Icon";
import { Heading } from "../Heading/Heading";
import { Text } from "../Text/Text";
import { MediaImage, type MediaOverlay } from "../MediaImage/MediaImage";
import styles from "./Card.module.css";

export type CardVariant = "photo" | "overlay" | "icon" | "content";

export type CardProps = {
  variant?: CardVariant;
  title: string;
  description?: string;
  href?: string;
  imageSrc?: string;
  imageAlt?: string;
  overlay?: MediaOverlay;
  icon?: IconName;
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
  className,
}: CardProps) {
  const inner = (
    <>
      {imageSrc && variant !== "icon" ? (
        <MediaImage
          src={imageSrc}
          alt={imageAlt}
          overlay={overlay}
          aspect={variant === "overlay" ? "square" : "photo"}
          className={styles.media}
        />
      ) : null}
      {variant === "icon" && icon ? (
        <span className={styles.iconWrap}>
          <Icon name={icon} size="lg" />
        </span>
      ) : null}
      <div className={styles.body}>
        {variant === "overlay" ? (
          <Heading as="h3" size="h4" tone="blanco">
            {title}
          </Heading>
        ) : (
          <Heading as="h3" size="h5" tone="azul">
            {title}
          </Heading>
        )}
        {description ? (
          <Text
            variant={variant === "overlay" ? "caption" : "muted"}
            tone={variant === "overlay" ? "blanco" : undefined}
          >
            {description}
          </Text>
        ) : null}
      </div>
    </>
  );

  const classNames = cx(styles.card, styles[variant], className);

  if (href) {
    return (
      <a className={classNames} href={href}>
        {inner}
      </a>
    );
  }

  return <article className={classNames}>{inner}</article>;
}
