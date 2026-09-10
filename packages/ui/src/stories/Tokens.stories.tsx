import type { Meta, StoryObj } from "@storybook/react-vite";

const COLORS = [
  { name: "Naranjo máquina", hex: "#F05A28", role: "Energía, dinamismo y vitalidad." },
  { name: "Azul medianoche", hex: "#172A3A", role: "Soporte técnico y profesionalismo." },
  { name: "Verde lima técnico", hex: "#8CC63F", role: "Dirección, contraste y energía." },
  { name: "Blanco cálido", hex: "#F3F2ED", role: "Espacio, claridad y respiro." },
  { name: "Negro grafito", hex: "#171717", role: "Textos, fondos y alto contraste." },
];

const meta: Meta = {
  title: "Foundation/Tokens",
};

export default meta;
type Story = StoryObj;

export const Color: Story = {
  render: () => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
        minHeight: "100vh",
      }}
    >
      {COLORS.map((color) => (
        <div
          key={color.hex}
          style={{
            background: color.hex,
            color: color.hex === "#F3F2ED" ? "#171717" : "#F3F2ED",
            padding: "2.5rem 1.5rem",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            gap: 8,
            minHeight: 280,
            fontFamily: "Space Grotesk, sans-serif",
          }}
        >
          <strong style={{ fontFamily: "Barlow Condensed, sans-serif", fontSize: 28 }}>
            {color.name}
          </strong>
          <span>{color.hex}</span>
          <span style={{ opacity: 0.8, fontSize: 13 }}>{color.role}</span>
        </div>
      ))}
    </div>
  ),
};

export const Type: Story = {
  render: () => (
    <div style={{ padding: "4rem 6vw", display: "grid", gap: 32 }}>
      <div>
        <p style={{ letterSpacing: "0.14em", textTransform: "uppercase", fontSize: 12 }}>
          Tipografía principal · Nitti Grotesk Condensed → Barlow Condensed
        </p>
        <p
          style={{
            fontFamily: "Barlow Condensed, sans-serif",
            fontSize: "clamp(2.5rem, 7vw, 5.5rem)",
            fontWeight: 800,
            lineHeight: 0.92,
            margin: 0,
          }}
        >
          Un lenguaje en movimiento.
        </p>
      </div>
      <div>
        <p style={{ letterSpacing: "0.14em", textTransform: "uppercase", fontSize: 12 }}>
          Tipografía secundaria · Neue Haas Grotesk → Inter / Helvetica Neue
        </p>
        <p style={{ fontFamily: "Inter, Helvetica Neue, sans-serif", fontSize: 18, maxWidth: 640 }}>
          Legibilidad, equilibrio y versatilidad. Una tipografía sans serif atemporal,
          de estética neutral y profesional.
        </p>
      </div>
      <div>
        <p style={{ letterSpacing: "0.14em", textTransform: "uppercase", fontSize: 12 }}>
          Tipografía de apoyo / datos · Space Grotesk
        </p>
        <p
          style={{
            fontFamily: "Space Grotesk, sans-serif",
            letterSpacing: "0.12em",
            textTransform: "uppercase",
          }}
        >
          Territorio · Trabajo · Progreso
        </p>
      </div>
    </div>
  ),
};

export const Spacing: Story = {
  render: () => {
    const steps = [4, 8, 12, 16, 24, 32, 48, 64, 96];
    return (
      <div style={{ padding: 32, display: "grid", gap: 12 }}>
        {steps.map((px) => (
          <div key={px} style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <span
              style={{
                fontFamily: "Space Grotesk, sans-serif",
                width: 64,
                fontSize: 12,
              }}
            >
              {px}px
            </span>
            <div style={{ height: 12, width: px, background: "#F05A28" }} />
          </div>
        ))}
      </div>
    );
  },
};
