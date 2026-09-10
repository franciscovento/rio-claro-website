import type { ReactNode } from "react";
import { cx } from "../../lib/cx";
import { Container, type ContainerWidth } from "../Container/Container";
import { Trajectory } from "../Trajectory/Trajectory";
import styles from "./Section.module.css";

export type SectionTone = "light" | "navy" | "warm" | "grafito";

export type SectionProps = {
  id?: string;
  tone?: SectionTone;
  contained?: boolean;
  width?: ContainerWidth;
  withPattern?: boolean;
  className?: string;
  children: ReactNode;
};

export function Section({
  id,
  tone = "light",
  contained = true,
  width = "default",
  withPattern = false,
  className,
  children,
}: SectionProps) {
  return (
    <section id={id} className={cx(styles.section, styles[tone], className)}>
      {withPattern ? (
        <Trajectory variant="pattern" className={styles.pattern} opacity={0.45} />
      ) : null}
      {contained ? (
        <Container width={width} className={styles.inner}>
          {children}
        </Container>
      ) : (
        children
      )}
    </section>
  );
}
