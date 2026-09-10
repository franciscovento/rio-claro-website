import type { Meta, StoryObj } from "@storybook/react-vite";
import { Logo } from "./Logo";

const meta: Meta<typeof Logo> = {
  title: "Identity/Logo",
  component: Logo,
};

export default meta;
type Story = StoryObj<typeof Logo>;

export const Dark: Story = {
  args: { tone: "dark" },
};

export const Light: Story = {
  args: { tone: "light" },
  globals: { backgrounds: { value: "azul" } },
};

export const Compact: Story = {
  args: { compact: true },
};
