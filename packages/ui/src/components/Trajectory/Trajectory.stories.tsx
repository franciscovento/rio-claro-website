import type { Meta, StoryObj } from "@storybook/react-vite";
import { Trajectory } from "./Trajectory";

const meta: Meta<typeof Trajectory> = {
  title: "Identity/Trajectory",
  component: Trajectory,
};

export default meta;
type Story = StoryObj<typeof Trajectory>;

export const Flow: Story = {
  args: { variant: "flow" },
  decorators: [
    (Story) => (
      <div style={{ height: 280, background: "#F3F2ED" }}>
        <Story />
      </div>
    ),
  ],
};

export const Diagonal: Story = {
  args: { variant: "diagonal" },
  decorators: [
    (Story) => (
      <div style={{ height: 240, background: "#172A3A" }}>
        <Story />
      </div>
    ),
  ],
};

export const Pattern: Story = {
  args: { variant: "pattern" },
  decorators: [
    (Story) => (
      <div style={{ height: 240, background: "#172A3A" }}>
        <Story />
      </div>
    ),
  ],
  globals: { backgrounds: { value: "azul" } },
};
