import { cx } from "../../lib/cx";
import { Icon, type IconItem } from "../Icon/Icon";
import styles from "./IconRow.module.css";

export type IconRowProps = {
  items: IconItem[];
  tone?: "light" | "dark";
  className?: string;
};

export function IconRow({ items, tone = "dark", className }: IconRowProps) {
  return (
    <ul className={cx(styles.row, styles[tone], className)}>
      {items.map((item) => (
        <li key={`${item.name}-${item.label}`} className={styles.item}>
          <Icon name={item.name} size="md" />
          <span>{item.label}</span>
        </li>
      ))}
    </ul>
  );
}
