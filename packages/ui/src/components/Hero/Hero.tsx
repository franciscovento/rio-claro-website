import { Button } from "../Button/Button";
import { Container } from "../Container/Container";
import { Heading } from "../Heading/Heading";
import { Icon, type IconItem } from "../Icon/Icon";
import { MediaImage, placeholderSrc } from "../MediaImage/MediaImage";
import { Text } from "../Text/Text";
import { Trajectory } from "../Trajectory/Trajectory";
import { Header, type HeaderProps } from "../Header/Header";
import type { Cta } from "../../lib/types";
import { cx } from "../../lib/cx";
import styles from "./Hero.module.css";

export type HeroProps = {
  kicker?: string;
  title: string;
  accentTitle?: string;
  description?: string;
  cta?: Cta;
  imageSrc?: string;
  imageAlt?: string;
  iconItems?: IconItem[];
  showTrajectories?: boolean;
  showHeader?: boolean;
  header?: HeaderProps;
  size?: "full" | "default";
};

const DEFAULT_ICONS: IconItem[] = [
  { name: "territorio", label: "Movimiento de tierra" },
  { name: "infraestructura", label: "Infraestructura" },
  { name: "sostenibilidad", label: "Desarrollo sostenible" },
  { name: "comunidades", label: "Comunidades más fuertes" },
];

export function Hero({
  kicker = "Movimiento que construye futuro",
  title,
  accentTitle,
  description,
  cta = { label: "Conoce más", href: "#contenido" },
  imageSrc = placeholderSrc("territory"),
  imageAlt = "Territorio en movimiento",
  iconItems = DEFAULT_ICONS,
  showTrajectories = true,
  showHeader = true,
  header,
  size = "full",
}: HeroProps) {
  return (
    <section className={cx(styles.hero, styles[size])}>
      <MediaImage
        src={imageSrc}
        alt={imageAlt}
        overlay="scrim"
        aspect="hero"
        className={styles.media}
      />
      {showTrajectories ? (
        <Trajectory className={styles.trajectories} variant="flow" />
      ) : null}

      {showHeader ? (
        <Header tone="light" overlay {...header} />
      ) : null}

      <Container width="wide" className={styles.content}>
        {kicker ? (
          <Text variant="kicker" tone="blanco">
            {kicker}
          </Text>
        ) : null}
        <Heading as="h1" size="h1" tone="blanco" accent={accentTitle}>
          {title}
        </Heading>
        {description ? (
          <Text variant="lead" tone="blanco" className={styles.description}>
            {description}
          </Text>
        ) : null}
        {cta ? (
          <div className={styles.actions}>
            <Button href={cta.href}>{cta.label}</Button>
          </div>
        ) : null}
      </Container>

      {iconItems.length > 0 ? (
        <div className={styles.iconRow}>
          {iconItems.map((item) => (
            <div key={item.name} className={styles.iconItem}>
              <Icon name={item.name} size="md" />
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}
