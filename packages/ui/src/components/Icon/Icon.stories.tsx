import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icon, ICON_NAMES } from "./Icon";
import { IconRow } from "./IconRow";

const meta: Meta<typeof Icon> = {
  title: "Identity/Icon",
  component: Icon,
};

export default meta;
type Story = StoryObj<typeof Icon>;

export const Territorio: Story = {
  args: { name: "territorio", size: "lg" },
};

export const FullSet: Story = {
  render: () => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
        gap: 24,
        padding: 32,
        color: "#172A3A",
      }}
    >
      {ICON_NAMES.map((name) => (
        <div
          key={name}
          style={{
            display: "grid",
            justifyItems: "center",
            gap: 8,
            fontFamily: "Space Grotesk, sans-serif",
            fontSize: 12,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          <Icon name={name} size="lg" />
          {name}
        </div>
      ))}
    </div>
  ),
};

export const Row: Story = {
  render: () => (
    <div style={{ padding: 32 }}>
      <IconRow
        items={[
          { name: "territorio", label: "Territorio" },
          { name: "progreso", label: "Progreso" },
          { name: "sostenibilidad", label: "Sustentabilidad" },
          { name: "comunidades", label: "Personas" },
        ]}
      />
    </div>
  ),
};
