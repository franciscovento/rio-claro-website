import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "../../lib/cx";
import { Icon } from "../Icon/Icon";
import styles from "./Button.module.css";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "inverse"
  | "navy"
  | "lima"
  | "link";
export type ButtonSize = "sm" | "md";

export type ButtonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  href?: string;
  children: ReactNode;
  withArrow?: boolean;
  className?: string;
  dataFicha?: string;
} & ButtonHTMLAttributes<HTMLButtonElement>;

export function Button({
  variant = "primary",
  size = "md",
  href,
  children,
  withArrow = true,
  className,
  dataFicha,
  type = "button",
  ...rest
}: ButtonProps) {
  const classNames = cx(
    styles.button,
    styles[variant],
    styles[size],
    className,
  );
  const content = (
    <>
      <span>{children}</span>
      {withArrow ? <Icon name="continua" size="sm" /> : null}
    </>
  );

  if (href) {
    return (
      <a className={classNames} href={href} data-ficha={dataFicha}>
        {content}
      </a>
    );
  }

  return (
    <button className={classNames} type={type} {...rest}>
      {content}
    </button>
  );
}
