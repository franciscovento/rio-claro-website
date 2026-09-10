import type { Meta, StoryObj } from "@storybook/react-vite";
import { Container } from "./Container";

const meta: Meta<typeof Container> = {
  title: "Layout/Container",
  component: Container,
  args: {
    children: "Contenido alineado al sistema de márgenes Río Claro.",
  },
};

export default meta;
type Story = StoryObj<typeof Container>;

function Box({ label }: { label: string }) {
  return (
    <div
      style={{
        background: "#172A3A",
        color: "#F3F2ED",
        padding: "2rem",
        fontFamily: "Space Grotesk, sans-serif",
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        fontSize: "0.8rem",
      }}
    >
      {label}
    </div>
  );
}

export const Default: Story = {
  args: { children: <Box label="Ancho default (72rem)" /> },
};

export const Narrow: Story = {
  args: { width: "narrow", children: <Box label="Ancho narrow (texto)" /> },
};

export const Wide: Story = {
  args: { width: "wide", children: <Box label="Ancho wide (hero / header)" /> },
};
