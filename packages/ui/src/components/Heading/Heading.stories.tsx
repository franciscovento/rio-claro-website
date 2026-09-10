import type { Meta, StoryObj } from "@storybook/react-vite";
import { Heading } from "./Heading";
import { Section } from "../Section/Section";

const meta: Meta<typeof Heading> = {
  title: "Typography/Heading",
  component: Heading,
};

export default meta;
type Story = StoryObj<typeof Heading>;

export const DisplayWithAccent: Story = {
  args: {
    as: "h1",
    size: "display",
    children: "La transformación",
    accent: "nunca se detiene.",
  },
};

export const Scale: Story = {
  render: () => (
    <Section>
      <div style={{ display: "grid", gap: "1.5rem" }}>
        <Heading as="h1" size="h1" accent="en movimiento.">
          Un lenguaje
        </Heading>
        <Heading as="h2">El movimiento construye mañana.</Heading>
        <Heading as="h3">Trayectorias que construyen nuevas oportunidades.</Heading>
        <Heading as="h4">Territorio, trabajo, progreso.</Heading>
        <Heading as="h5">Más que movimiento. Desarrollo real.</Heading>
      </div>
    </Section>
  ),
};

export const OnNavy: Story = {
  args: {
    as: "h2",
    tone: "blanco",
    children: "Más que movimiento.",
    accent: "Desarrollo real.",
  },
  globals: { backgrounds: { value: "azul" } },
};
