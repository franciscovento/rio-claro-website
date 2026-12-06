import { CountValue } from "../StatRow/CountValue";
import type { StatItem } from "../StatRow/StatRow";
import { Heading } from "../Heading/Heading";
import { Text } from "../Text/Text";
import styles from "./CaseList.module.css";

export type CasePhoto = {
  src: string;
  alt?: string;
};

export type CaseItem = {
  index: string;
  title: string;
  body?: string;
  stats?: StatItem[];
  photos?: CasePhoto[];
};

export type CaseListProps = {
  id?: string;
  heading?: string;
  intro?: string;
  items: CaseItem[];
};

export function CaseList({ id, heading, intro, items }: CaseListProps) {
  return (
    <div id={id} className={styles.wrap}>
      {heading ? (
        <Heading as="h2" size="h2">
          {heading}
        </Heading>
      ) : null}
      {intro ? <Text>{intro}</Text> : null}
      <div data-stagger="" className={styles.list}>
        {items.map((item) => (
          <article key={item.index} id={`obra-${item.index}`} className={styles.case}>
            {item.photos && item.photos.length > 0 ? (
              <div className={styles.gallery}>
                {item.photos.map((photo) => (
                  <img key={photo.src} src={photo.src} alt={photo.alt || ""} />
                ))}
              </div>
            ) : null}
            <div className={styles.copy}>
              <span className={styles.index}>{item.index}</span>
              <h3 className={styles.title}>
                {item.title.split("\n").map((line, lineIndex) => (
                  <span key={`${item.index}-${lineIndex}`}>
                    {lineIndex > 0 ? <br /> : null}
                    {line}
                  </span>
                ))}
              </h3>
              {item.body ? <p className={styles.body}>{item.body}</p> : null}
            </div>
            <div className={styles.stats}>
              {item.stats?.map((stat) => (
                <div key={stat.value + stat.label} className={styles.stat}>
                  <strong>
                    <CountValue value={stat.value} />
                  </strong>
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
