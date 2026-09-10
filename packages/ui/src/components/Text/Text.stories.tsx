import type { Meta, StoryObj } from "@storybook/react-vite";
import { Text } from "./Text";
import { Section } from "../Section/Section";

const meta: Meta<typeof Text> = {
  title: "Typography/Text",
  component: Text,
};

export default meta;
type Story = StoryObj<typeof Text>;

export const Body: Story = {
  args: {
    children:
      "Movimiento de tierra, infraestructura y soluciones que impulsan un mejor mañana.",
  },
};

export const Variants: Story = {
  render: () => (
    <Section>
      <div style={{ display: "grid", gap: "1.25rem", maxWidth: 640 }}>
        <Text variant="kicker">Territorio · Trabajo · Progreso</Text>
        <Text variant="lead">
          Una tipografía sólida, técnica y contemporánea que comunica fuerza,
          claridad y progreso.
        </Text>
        <Text>
          Recursos gráficos que expresan la esencia de la marca a través de
          trayectorias, un sistema flexible y una paleta de color que impulsa su
          identidad.
        </Text>
        <Text variant="muted">
          Aplicaciones que llevan el movimiento de la marca a cada punto de
          contacto.
        </Text>
        <Text variant="data">Ruta 02 · Flujo</Text>
        <Text variant="caption">Río Claro Maquinarias</Text>
      </div>
    </Section>
  ),
};
