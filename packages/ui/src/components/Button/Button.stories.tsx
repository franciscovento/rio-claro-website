import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./Button";

const meta: Meta<typeof Button> = {
  title: "Actions/Button",
  component: Button,
  args: { children: "Cotiza aquí" },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = {
  args: { variant: "primary", href: "#cotiza" },
};

export const SecondaryOnDark: Story = {
  args: { variant: "secondary" },
  globals: { backgrounds: { value: "azul" } },
};

export const Ghost: Story = {
  args: { variant: "ghost", children: "Conoce más" },
};

export const Inverse: Story = {
  args: { variant: "inverse" },
  globals: { backgrounds: { value: "grafito" } },
};

export const WithoutArrow: Story = {
  args: { withArrow: false, children: "Enviar" },
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", padding: 24 }}>
      <Button size="sm">Cotiza aquí</Button>
      <Button size="md">Cotiza aquí</Button>
    </div>
  ),
};
