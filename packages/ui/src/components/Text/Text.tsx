import type { ReactNode } from "react";
import { cx } from "../../lib/cx";
import styles from "./Text.module.css";

export type TextVariant =
  | "body"
  | "lead"
  | "kicker"
  | "caption"
  | "data"
  | "muted";

export type TextTone = "grafito" | "blanco" | "azul" | "naranjo";

export type TextProps = {
  as?: "p" | "span" | "div" | "li";
  variant?: TextVariant;
  tone?: TextTone;
  className?: string;
  children: ReactNode;
};

export function Text({
  as: Tag = "p",
  variant = "body",
  tone,
  className,
  children,
}: TextProps) {
  return (
    <Tag
      className={cx(
        styles.text,
        styles[variant],
        tone && styles[tone],
        className,
      )}
    >
      {children}
    </Tag>
  );
}
