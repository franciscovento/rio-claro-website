import type { Meta, StoryObj } from "@storybook/react-vite";
import { MediaImage, placeholderSrc } from "./MediaImage";

const meta: Meta<typeof MediaImage> = {
  title: "Media/Image",
  component: MediaImage,
};

export default meta;
type Story = StoryObj<typeof MediaImage>;

export const Photography: Story = {
  args: {
    src: placeholderSrc("territory"),
    alt: "Territorio real",
    aspect: "wide",
  },
};

export const WithTrajectories: Story = {
  args: {
    src: placeholderSrc("machinery"),
    alt: "Maquinaria en movimiento",
    overlay: "trajectories",
    aspect: "hero",
  },
};

export const DiagonalGraphic: Story = {
  args: {
    src: placeholderSrc("people"),
    alt: "Personas que hacen progreso",
    overlay: "diagonal",
    aspect: "photo",
  },
};

export const Detail: Story = {
  args: {
    src: placeholderSrc("detail"),
    alt: "Detalle de material",
    aspect: "square",
  },
};
