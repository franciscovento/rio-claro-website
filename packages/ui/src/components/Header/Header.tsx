"use client";

import { useState } from "react";
import { cx } from "../../lib/cx";
import type { Cta, NavItem } from "../../lib/types";
import { Button } from "../Button/Button";
import { Container } from "../Container/Container";
import { Logo } from "../Logo/Logo";
import styles from "./Header.module.css";

export type HeaderProps = {
  navItems?: NavItem[];
  cta?: Cta;
  tone?: "light" | "dark";
  overlay?: boolean;
  currentPath?: string;
};

const DEFAULT_NAV: NavItem[] = [
  { label: "Nosotros", href: "/nosotros" },
  { label: "Servicios", href: "/servicios" },
  { label: "Proyectos", href: "/proyectos" },
  { label: "Sustentabilidad", href: "/sustentabilidad" },
  { label: "Contacto", href: "/contacto" },
];

const DEFAULT_CTA: Cta = {
  label: "Cotiza aquí",
  href: "/contacto",
};

export function Header({
  navItems = DEFAULT_NAV,
  cta = DEFAULT_CTA,
  tone = "dark",
  overlay = false,
  currentPath,
}: HeaderProps) {
  const [open, setOpen] = useState(false);

  return (
    <header
      className={cx(
        styles.header,
        styles[tone],
        overlay && styles.overlay,
        open && styles.open,
      )}
    >
      <Container width="wide" className={styles.bar}>
        <a className={styles.brand} href="/" aria-label="Río Claro Maquinarias">
          <Logo tone={tone === "light" ? "light" : "dark"} />
        </a>

        <nav className={styles.nav} aria-label="Principal">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={cx(
                styles.link,
                currentPath === item.href && styles.active,
              )}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className={styles.cta}>
          <Button
            href={cta.href}
            variant={tone === "light" ? "primary" : "primary"}
            size="sm"
          >
            {cta.label}
          </Button>
        </div>

        <button
          className={styles.menuButton}
          type="button"
          aria-expanded={open}
          aria-controls="rio-claro-mobile-nav"
          onClick={() => setOpen((value) => !value)}
        >
          <span className={styles.menuLabel}>{open ? "Cerrar" : "Menú"}</span>
          <span className={styles.burger} />
        </button>
      </Container>

      <div
        id="rio-claro-mobile-nav"
        className={styles.mobile}
        hidden={!open}
      >
        <nav aria-label="Principal móvil">
          {navItems.map((item) => (
            <a key={item.href} href={item.href} className={styles.mobileLink}>
              {item.label}
            </a>
          ))}
        </nav>
        <Button href={cta.href}>{cta.label}</Button>
      </div>
    </header>
  );
}
