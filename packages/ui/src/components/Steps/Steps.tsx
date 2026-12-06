import { Heading } from "../Heading/Heading";
import { Text } from "../Text/Text";
import styles from "./Steps.module.css";

export type StepItem = {
  index: string;
  title: string;
  body?: string;
};

export type StepsProps = {
  id?: string;
  kicker?: string;
  kickerTone?: "naranjo" | "grafito";
  heading?: string;
  intro?: string;
  columns?: 2 | 3;
  /** section: Barlow 36 heading. display: Barlow 48 heading. lead: Barlow 48 intro. */
  variant?: "section" | "display" | "lead";
  items: StepItem[];
};

export function Steps({ id, kicker, kickerTone = "naranjo", heading, intro, columns = 3, variant = "section", items }: StepsProps) {
  return (
    <div id={id} className={styles.wrap}>
      {kicker ? (
        <Text variant="kicker" tone={kickerTone} className={styles.sectionKicker}>
          {kicker}
        </Text>
      ) : null}
      {heading ? (
        <Heading as="h2" size="h2" className={variant === "display" ? styles.headingDisplay : styles.headingSection}>
          {heading.split("\n").map((line, lineIndex) => (
            <span key={line}>
              {lineIndex > 0 ? <br /> : null}
              {line}
            </span>
          ))}
        </Heading>
      ) : null}
      {intro ? <p className={variant === "lead" ? styles.introLead : styles.intro}>{intro}</p> : null}
      {items.length > 0 ? (
      <ol
        data-stagger=""
        className={`${columns === 2 ? styles.two : styles.three}${variant === "lead" ? ` ${styles.leadSteps}` : ""}`}
      >
        {items.map((item) => (
          <li key={item.index + item.title}>
            <span className={styles.index}>{item.index}</span>
            <div>
              <h3>{item.title}</h3>
              {item.body ? <p>{item.body}</p> : null}
            </div>
          </li>
        ))}
      </ol>
      ) : null}
    </div>
  );
}
