import type { Meta, StoryObj } from "@storybook/react-vite";
import { Header } from "./Header";

const meta: Meta<typeof Header> = {
  title: "Navigation/Header",
  component: Header,
};

export default meta;
type Story = StoryObj<typeof Header>;

export const OnLight: Story = {
  args: { tone: "dark" },
  globals: { backgrounds: { value: "blanco" } },
};

export const OnDark: Story = {
  args: { tone: "light" },
  globals: { backgrounds: { value: "azul" } },
};

export const OverlayHero: Story = {
  args: { tone: "light", overlay: true },
  decorators: [
    (Story) => (
      <div
        style={{
          minHeight: 320,
          background:
            "linear-gradient(90deg, #172A3A, #3d4c3a 55%, #8aa7c4)",
          position: "relative",
        }}
      >
        <Story />
      </div>
    ),
  ],
};
