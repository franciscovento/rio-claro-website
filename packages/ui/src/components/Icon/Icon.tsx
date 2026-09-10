import type { ReactElement } from "react";

export const ICON_NAMES = [
  "territorio",
  "progreso",
  "sostenibilidad",
  "comunidades",
  "infraestructura",
  "trayectoria",
  "continua",
  "activa",
  "tecnica",
  "expansiva",
] as const;

export type IconName = (typeof ICON_NAMES)[number];

const strokeProps = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function Territorio() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path {...strokeProps} d="M4 24 L12 10 L16 16 L20 8 L28 24 Z" />
      <path {...strokeProps} d="M4 24 H28" />
    </svg>
  );
}

function Progreso() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path {...strokeProps} d="M6 24 V16" />
      <path {...strokeProps} d="M13 24 V12" />
      <path {...strokeProps} d="M20 24 V8" />
      <path {...strokeProps} d="M27 24 V14" />
    </svg>
  );
}

function Sostenibilidad() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path {...strokeProps} d="M16 26 V14" />
      <path
        {...strokeProps}
        d="M16 14 C16 8 22 7 24 12 C20 12 18 16 16 14"
      />
      <path
        {...strokeProps}
        d="M16 16 C16 10 10 8 8 13 C12 13 14 18 16 16"
      />
    </svg>
  );
}

function Comunidades() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <circle {...strokeProps} cx="11" cy="12" r="3" />
      <circle {...strokeProps} cx="21" cy="12" r="3" />
      <path {...strokeProps} d="M6 24 C6 19 8.5 17 11 17 C13.5 17 16 19 16 24" />
      <path {...strokeProps} d="M16 24 C16 19 18.5 17 21 17 C23.5 17 26 19 26 24" />
    </svg>
  );
}

function Infraestructura() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path {...strokeProps} d="M6 20 L16 14 L26 20 L16 26 Z" />
      <path {...strokeProps} d="M6 14 L16 8 L26 14 L16 20 Z" />
    </svg>
  );
}

function Trayectoria() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path {...strokeProps} d="M4 24 C10 24 12 8 20 8 C26 8 28 16 28 16" />
      <path {...strokeProps} d="M24 12 L28 16 L24 18" />
    </svg>
  );
}

function Continua() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path {...strokeProps} d="M6 16 H24" />
      <path {...strokeProps} d="M18 10 L26 16 L18 22" />
    </svg>
  );
}

function Activa() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <circle {...strokeProps} cx="16" cy="16" r="8" />
    </svg>
  );
}

function Tecnica() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path {...strokeProps} d="M7 22 H25" />
      <path {...strokeProps} d="M7 16 H25" />
      <path {...strokeProps} d="M7 10 H25" />
    </svg>
  );
}

function Expansiva() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <circle
        {...strokeProps}
        cx="16"
        cy="16"
        r="8"
        strokeDasharray="2.2 2.6"
      />
    </svg>
  );
}

const ICONS: Record<IconName, () => ReactElement> = {
  territorio: Territorio,
  progreso: Progreso,
  sostenibilidad: Sostenibilidad,
  comunidades: Comunidades,
  infraestructura: Infraestructura,
  trayectoria: Trayectoria,
  continua: Continua,
  activa: Activa,
  tecnica: Tecnica,
  expansiva: Expansiva,
};

export type IconProps = {
  name: IconName;
  size?: "sm" | "md" | "lg";
  label?: string;
  className?: string;
};

export function Icon({ name, size = "md", label, className }: IconProps) {
  const Glyph = ICONS[name];
  const px = size === "sm" ? 20 : size === "lg" ? 40 : 28;

  return (
    <span
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{
        display: "inline-flex",
        width: px,
        height: px,
        color: "currentColor",
      }}
    >
      <Glyph />
    </span>
  );
}

export type IconItem = {
  name: IconName;
  label: string;
};
