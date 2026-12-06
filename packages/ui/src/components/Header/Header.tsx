"use client";

import { useEffect, useState } from "react";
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
  position?: "static" | "fixed";
  currentPath?: string;
};

const DEFAULT_NAV: NavItem[] = [
  { label: "Inicio", href: "/" },
  { label: "Servicios", href: "/servicios" },
  { label: "Maquinaria", href: "/maquinaria" },
  { label: "Proyectos", href: "/proyectos" },
  { label: "Nosotros", href: "/nosotros" },
];

const DEFAULT_CTA: Cta = {
  label: "Cotizar",
  href: "#cotizar",
};

export function Header({
  navItems = DEFAULT_NAV,
  cta = DEFAULT_CTA,
  tone = "dark",
  overlay = false,
  position = "static",
  currentPath,
}: HeaderProps) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (position !== "fixed") return;
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [position]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [currentPath]);

  return (
    <header
      className={cx(
        styles.header,
        styles[tone],
        overlay && styles.overlay,
        position === "fixed" && styles.fixed,
        scrolled && styles.scrolled,
        open && styles.open,
      )}
    >
      <Container width="wide" className={styles.bar}>
        <a className={styles.brand} href="/" aria-label="Río Claro Maquinarias">
          <Logo tone={open || tone === "light" ? "light" : "dark"} />
        </a>

        <nav className={styles.nav} aria-label="Principal">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={cx(styles.link, currentPath === item.href && styles.active)}
              aria-current={currentPath === item.href ? "page" : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className={styles.cta}>
          <Button href={cta.href} variant="primary" size="sm" withArrow={false}>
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
          <span className={cx(styles.burger, open && styles.burgerOpen)} />
        </button>
      </Container>

      <div
        id="rio-claro-mobile-nav"
        className={cx(styles.mobile, open && styles.mobileOpen)}
      >
        <nav aria-label="Principal móvil">
          {navItems.map((item, index) => (
            <a
              key={item.href}
              href={item.href}
              className={styles.mobileLink}
              style={{ animationDelay: `${80 + index * 45}ms` }}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <Button href={cta.href} withArrow={false} onClick={() => setOpen(false)}>
          {cta.label}
        </Button>
      </div>
    </header>
  );
}
