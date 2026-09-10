import type { Meta, StoryObj } from "@storybook/react-vite";
import { Section } from "./Section";
import { Heading } from "../Heading/Heading";
import { Text } from "../Text/Text";
import { Card } from "../Card/Card";
import { placeholderSrc } from "../MediaImage/MediaImage";

const meta: Meta<typeof Section> = {
  title: "Layout/Section",
  component: Section,
};

export default meta;
type Story = StoryObj<typeof Section>;

export const Light: Story = {
  args: {
    tone: "light",
    children: (
      <>
        <Heading as="h2">Concepto visual</Heading>
        <Text>
          Trayectorias que construyen nuevas oportunidades. Movimiento como
          estructura.
        </Text>
      </>
    ),
  },
};

export const NavyWithPattern: Story = {
  args: {
    tone: "navy",
    withPattern: true,
    children: (
      <Heading as="h2" tone="blanco" accent="en movimiento.">
        Transformación que sigue
      </Heading>
    ),
  },
};

export const ComposedCards: Story = {
  render: () => (
    <Section tone="light">
      <Heading as="h2">Elementos del lenguaje</Heading>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 20,
          marginTop: 32,
        }}
      >
        <Card
          variant="icon"
          icon="trayectoria"
          title="Líneas"
          description="Trayectorias, recorridos y desplazamientos que dan estructura al sistema."
        />
        <Card
          variant="icon"
          icon="continua"
          title="Curvas"
          description="Control y movimiento que entrega al sistema una misma trayectoria."
        />
        <Card
          variant="icon"
          icon="progreso"
          title="Ritmo"
          description="Repetición, dirección y espacios de pausa."
        />
      </div>
    </Section>
  ),
};

export const PhotoStrip: Story = {
  render: () => (
    <Section tone="warm" width="wide">
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 12,
        }}
      >
        <Card
          variant="overlay"
          title="Territorio real"
          imageSrc={placeholderSrc("territory")}
        />
        <Card
          variant="overlay"
          title="Proyectos en movimiento"
          imageSrc={placeholderSrc("machinery")}
        />
        <Card
          variant="overlay"
          title="Personas que hacen progreso"
          imageSrc={placeholderSrc("people")}
        />
      </div>
    </Section>
  ),
};
