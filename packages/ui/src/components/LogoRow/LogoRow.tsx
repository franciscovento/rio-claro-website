import { Heading } from "../Heading/Heading";
import styles from "./LogoRow.module.css";

export type LogoItem = {
  label: string;
  imageSrc?: string;
};

export type LogoRowProps = {
  id?: string;
  heading?: string;
  items: LogoItem[];
};

export function LogoRow({ id, heading, items }: LogoRowProps) {
  return (
    <div id={id} className={styles.wrap}>
      {heading ? (
        <Heading as="h2" size="h3">
          {heading}
        </Heading>
      ) : null}
      <ul>
        {items.map((item) => (
          <li key={item.label}>
            {item.imageSrc ? (
              <img src={item.imageSrc} alt={item.label} />
            ) : (
              item.label
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
