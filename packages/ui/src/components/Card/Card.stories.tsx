import type { Meta, StoryObj } from "@storybook/react-vite";
import { Card } from "./Card";
import { placeholderSrc } from "../MediaImage/MediaImage";

const meta: Meta<typeof Card> = {
  title: "Blocks/Card",
  component: Card,
};

export default meta;
type Story = StoryObj<typeof Card>;

export const Photo: Story = {
  args: {
    title: "Territorio real",
    description: "Imágenes que hablan de realidad.",
    imageSrc: placeholderSrc("territory"),
    href: "#",
  },
};

export const Overlay: Story = {
  args: {
    variant: "overlay",
    title: "Personas que hacen progreso",
    description: "Río Claro",
    imageSrc: placeholderSrc("people"),
    overlay: "trajectories",
  },
};

export const Icon: Story = {
  args: {
    variant: "icon",
    icon: "territorio",
    title: "Territorio",
    description: "Trayectorias que conectan nuevas oportunidades.",
  },
};

export const Grid: Story = {
  render: () => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: 16,
        padding: 24,
      }}
    >
      <Card
        variant="overlay"
        title="Territorio real"
        imageSrc={placeholderSrc("territory")}
        overlay="trajectories"
      />
      <Card
        variant="overlay"
        title="Maquinaria en movimiento"
        imageSrc={placeholderSrc("machinery")}
      />
      <Card
        variant="overlay"
        title="Personas que hacen progreso"
        imageSrc={placeholderSrc("people")}
      />
    </div>
  ),
};
