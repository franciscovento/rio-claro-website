import {
  Button,
  Container,
  Heading,
  Section,
  Text,
} from "@rio-claro/ui";

export default function Home() {
  return (
    <Section tone="light">
      <Container width="narrow">
        <Text variant="kicker">Río Claro · Ruta 2 · Flujo</Text>
        <Heading as="h1" size="h2" accent="fundación técnica.">
          Sitio en
        </Heading>
        <Text>
          Este repositorio todavía no publica páginas de producto. El sistema
          visual vive en Storybook; el contenido se modela en Strapi. Las
          páginas CMS se compondrán en tareas siguientes.
        </Text>
        <div
          style={{
            display: "flex",
            gap: "0.75rem",
            flexWrap: "wrap",
            marginTop: "1.5rem",
          }}
        >
          <Button href="http://localhost:6006">Abrir Storybook</Button>
          <Button href="http://localhost:1337/admin" variant="ghost" withArrow={false}>
            Abrir CMS
          </Button>
        </div>
      </Container>
    </Section>
  );
}
