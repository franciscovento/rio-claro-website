import type { Meta, StoryObj } from "@storybook/react-vite";
import { Hero } from "./Hero";
import { placeholderSrc } from "../MediaImage/MediaImage";

const meta: Meta<typeof Hero> = {
  title: "Blocks/Hero",
  component: Hero,
};

export default meta;
type Story = StoryObj<typeof Hero>;

export const TerritorioEnMovimiento: Story = {
  args: {
    kicker: "Movimiento que construye futuro",
    title: "Territorio en",
    accentTitle: "movimiento",
    description:
      "Soluciones de movimiento de tierra e infraestructura para un desarrollo más sostenible.",
    cta: { label: "Conoce más", href: "#servicios" },
    imageSrc: placeholderSrc("territory"),
  },
};

export const CompactWithoutIcons: Story = {
  args: {
    size: "default",
    title: "El movimiento construye",
    accentTitle: "mañana.",
    iconItems: [],
    imageSrc: placeholderSrc("machinery"),
  },
};

export const WithoutTrajectories: Story = {
  args: {
    title: "Una marca que avanza",
    accentTitle: "en el territorio.",
    showTrajectories: false,
    imageSrc: placeholderSrc("people"),
  },
};
