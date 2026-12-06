import { ScrollCue } from "../ScrollCue/ScrollCue";
import { CountValue } from "./CountValue";
import styles from "./StatRow.module.css";

export type StatItem = {
  value: string;
  label: string;
  icon?: "mountain" | "clock" | "truck" | "shield";
};

function StatIcon({ name }: { name: NonNullable<StatItem["icon"]> }) {
  const common = {
    viewBox: "0 0 32 32",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  if (name === "clock") {
    return (
      <svg {...common}>
        <circle cx="16" cy="16" r="10" />
        <path d="M16 10 V16 L20 19" />
      </svg>
    );
  }
  if (name === "truck") {
    return (
      <svg {...common}>
        <path d="M4 20 V12 H18 V20" />
        <path d="M18 15 H24 L28 20 V20 H18" />
        <circle cx="9" cy="22" r="2" />
        <circle cx="23" cy="22" r="2" />
      </svg>
    );
  }
  if (name === "shield") {
    return (
      <svg {...common}>
        <path d="M16 5 L26 9 V16 C26 22 21 26 16 28 C11 26 6 22 6 16 V9 Z" />
        <path d="M16 12 V20" />
        <path d="M12 16 H20" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M4 24 L12 12 L17 18 L22 8 L28 24 Z" />
      <path d="M4 24 H28" />
    </svg>
  );
}

export type StatRowProps = {
  id?: string;
  heading?: string;
  items: StatItem[];
  tone?: "light" | "navy";
  variant?: "display" | "metric";
  scrollTarget?: string;
};

export function StatRow({ id, heading, items, tone = "light", variant = "display", scrollTarget }: StatRowProps) {
  const inline = variant === "display" && !heading && items.every((item) => !item.icon);
  const root = [tone === "navy" ? styles.navy : styles.light, variant === "metric" ? styles.metric : "", inline ? styles.inline : ""]
    .filter(Boolean)
    .join(" ");
  return (
    <div id={id} className={root}>
      {heading ? <h2 className={styles.heading}>{heading}</h2> : null}
      <div className={styles.row}>
        <dl data-stagger="" className={styles.list}>
          {items.map((item) => (
            <div key={`${item.value}-${item.label}`} className={item.icon ? styles.marked : styles.item}>
              {item.icon ? <StatIcon name={item.icon} /> : null}
              <dt className={styles.value}>
                <CountValue value={item.value} />
                {item.icon ? <span className={styles.note}>| {item.label}</span> : null}
              </dt>
              {item.icon ? null : (
                <dd className={styles.label}>{variant === "metric" ? `| ${item.label}` : item.label}</dd>
              )}
            </div>
          ))}
        </dl>
        {scrollTarget ? <ScrollCue target={scrollTarget} /> : null}
      </div>
    </div>
  );
}
