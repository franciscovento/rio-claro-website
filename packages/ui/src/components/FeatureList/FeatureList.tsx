import { Heading } from "../Heading/Heading";
import { Text } from "../Text/Text";
import styles from "./FeatureList.module.css";

export type FeatureItem = {
  title: string;
  description?: string;
  href?: string;
};

export type FeatureListProps = {
  id?: string;
  heading?: string;
  intro?: string;
  variant?: "rows" | "chips";
  imageSrc?: string;
  imageAlt?: string;
  items: FeatureItem[];
};

export function FeatureList({
  id,
  heading,
  intro,
  variant = "rows",
  imageSrc,
  imageAlt = "",
  items,
}: FeatureListProps) {
  const list = (
    <div data-stagger="" className={variant === "chips" ? styles.chips : styles.rows}>
        {items.map((item) => {
          const body = (
            <>
              {variant === "chips" ? <span className={styles.check} aria-hidden>✓</span> : null}
              <span className={styles.title}>{item.title}</span>
              {item.description && variant === "rows" ? (
                <span className={styles.description}>{item.description}</span>
              ) : null}
              {variant === "rows" ? <span className={styles.arrow} aria-hidden>→</span> : null}
            </>
          );
          if (item.href) {
            return (
              <a key={item.title} className={variant === "chips" ? styles.chip : styles.row} href={item.href}>
                {body}
              </a>
            );
          }
          return (
            <div key={item.title} className={variant === "chips" ? styles.chip : styles.row}>
              {body}
            </div>
          );
        })}
    </div>
  );

  return (
    <div id={id} className={styles.wrap}>
      {heading ? (
        <Heading as="h2" size={variant === "chips" ? "h3" : "h2"} className={variant === "chips" ? styles.chipsHeading : undefined}>
          {heading}
        </Heading>
      ) : null}
      {intro ? <Text className={styles.intro}>{intro}</Text> : null}
      {imageSrc ? (
        <div className={styles.layout}>
          <img className={styles.side} src={imageSrc} alt={imageAlt} />
          {list}
        </div>
      ) : (
        list
      )}
    </div>
  );
}
