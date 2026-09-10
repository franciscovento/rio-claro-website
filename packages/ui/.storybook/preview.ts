import type { Preview } from "@storybook/react-vite";
import "../src/styles/base.css";

const preview: Preview = {
  parameters: {
    layout: "fullscreen",
    controls: { expanded: true },
    backgrounds: {
      options: {
        blanco: { name: "Blanco cálido", value: "#F3F2ED" },
        azul: { name: "Azul medianoche", value: "#172A3A" },
        grafito: { name: "Negro grafito", value: "#171717" },
      },
    },
    a11y: { test: "todo" },
  },
  initialGlobals: {
    backgrounds: { value: "blanco" },
  },
};

export default preview;
