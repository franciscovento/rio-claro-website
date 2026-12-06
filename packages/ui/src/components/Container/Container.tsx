import type { ReactNode } from "react";
import { cx } from "../../lib/cx";
import styles from "./Container.module.css";

export type ContainerWidth = "narrow" | "default" | "wide" | "page" | "full";

export type ContainerProps = {
  as?: "div" | "section" | "article" | "header" | "footer" | "nav" | "main";
  width?: ContainerWidth;
  className?: string;
  children: ReactNode;
};

export function Container({
  as: Tag = "div",
  width = "default",
  className,
  children,
}: ContainerProps) {
  return (
    <Tag className={cx(styles.container, styles[width], className)}>
      {children}
    </Tag>
  );
}
