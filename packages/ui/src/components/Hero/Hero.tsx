import { Button } from "../Button/Button";
import { Heading } from "../Heading/Heading";
import { Icon, type IconItem } from "../Icon/Icon";
import { MediaImage, placeholderSrc } from "../MediaImage/MediaImage";
import { ScrollCue } from "../ScrollCue/ScrollCue";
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
  cta?: Cta | null;
  imageSrc?: string;
  imageAlt?: string;
  /** Muted, looping backdrop. The image is the poster until the video is playing. */
  videoSrc?: string;
  videoPriority?: boolean;
  iconItems?: IconItem[];
  showTrajectories?: boolean;
  showHeader?: boolean;
  header?: HeaderProps;
  size?: "full" | "default" | "tall" | "lead";
  placement?: "center" | "end";
  align?: "start" | "center";
  /** stage: home portada, text low in the frame. poster: kicker and paragraph. band: caption over a photo. portfolio: proyectos frame. */
  layout?: "stage" | "poster" | "band" | "frame" | "portfolio" | "billboard";
  /** A short line centered in the frame, apart from the bottom copy. */
  centerLine?: string;
  secondaryCta?: Cta;
  scrollTarget?: string;
};

const DEFAULT_ICONS: IconItem[] = [
  { name: "territorio", label: "Movimiento de tierra" },
  { name: "infraestructura", label: "Infraestructura" },
  { name: "sostenibilidad", label: "Desarrollo sostenible" },
  { name: "comunidades", label: "Comunidades más fuertes" },
];

export function Hero({
  kicker,
  title,
  accentTitle,
  description,
  cta = { label: "Conoce más", href: "#contenido" },
  imageSrc = placeholderSrc("territory"),
  imageAlt = "Territorio en movimiento",
  videoSrc,
  videoPriority = false,
  iconItems = DEFAULT_ICONS,
  showTrajectories = true,
  showHeader = true,
  header,
  size = "full",
  placement = "center",
  align = "start",
  layout,
  centerLine,
  secondaryCta,
  scrollTarget,
}: HeroProps) {
  return (
    <section className={cx(styles.hero, size === "full" && styles.full, size === "default" && styles.default, size === "tall" && styles.stageTall, size === "lead" && styles.stageLead, styles[placement], layout && styles[layout], align === "center" && styles.alignCenter)}>
      <MediaImage
        src={imageSrc}
        alt={imageAlt}
        overlay={layout === "band" ? "none" : "scrim"}
        aspect="hero"
        className={styles.media}
        videoSrc={videoSrc}
        videoPriority={videoPriority}
      />
      {showTrajectories ? (
        <Trajectory className={styles.trajectories} variant="flow" />
      ) : null}

      {showHeader ? (
        <Header tone="light" overlay {...header} />
      ) : null}

      {centerLine ? (
        <p className={styles.centerLine}>{centerLine}</p>
      ) : null}

      <div className={styles.content}>
        {kicker ? (
          <Text variant="kicker" tone="blanco" className={styles.kicker}>
            {kicker}
          </Text>
        ) : null}
        {layout === "poster" || !title ? null : (
          <Heading as="h1" size="h1" tone="blanco" accent={accentTitle}>
            {title.split("\n").map((line, lineIndex) => (
              <span key={`${lineIndex}-${line}`}>
                {lineIndex > 0 ? (
                  <>
                    {" "}
                    <br className={styles.deskBreak} />
                  </>
                ) : null}
                {line.split("||").map((chunk, chunkIndex) => (
                  <span key={`${lineIndex}-${chunkIndex}`}>
                    {chunkIndex > 0 ? (
                      <>
                        {" "}
                        <br className={styles.mobileBreak} />
                      </>
                    ) : null}
                    {chunk.split(/(\*\*[^*]+\*\*)/g).map((part, partIndex) =>
                      part.startsWith("**") ? (
                        <strong key={`${lineIndex}-${chunkIndex}-${partIndex}`}>{part.slice(2, -2)}</strong>
                      ) : (
                        part
                      ),
                    )}
                  </span>
                ))}
              </span>
            ))}
          </Heading>
        )}
        {description ? (
          <Text variant="lead" tone="blanco" className={styles.description}>
            {description}
          </Text>
        ) : null}
        {cta || secondaryCta ? (
          <div className={styles.actions}>
            {cta ? (
              <Button href={cta.href} variant={cta.variant ?? "primary"} withArrow={false}>
                {cta.label}
              </Button>
            ) : null}
            {secondaryCta ? (
              <Button
                href={secondaryCta.href}
                variant={secondaryCta.variant ?? "link"}
                withArrow={false}
              >
                {secondaryCta.label}
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>

      {scrollTarget ? <ScrollCue target={scrollTarget} className={styles.cue} /> : null}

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
