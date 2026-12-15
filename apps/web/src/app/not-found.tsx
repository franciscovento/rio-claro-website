import type { Metadata } from "next";
import { Button, Heading, Section, Text } from "@rio-claro/ui";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: "Página no encontrada",
};

export default function NotFound() {
  return (
    <Section tone="navy" className={styles.missing}>
      <div className={styles.inner}>
        <p className={styles.kicker}>404</p>
        <Heading as="h1" size="h2" tone="blanco">
          Página no encontrada
        </Heading>
        <Text tone="blanco" className={styles.copy}>
          Esa dirección no existe o fue movida. Vuelve al inicio para seguir navegando.
        </Text>
        <Button href="/" variant="primary" withArrow={false}>
          Volver al inicio
        </Button>
      </div>
    </Section>
  );
}
