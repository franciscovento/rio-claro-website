"use client";

import { useEffect, useId, useRef } from "react";
import { Button } from "@rio-claro/ui";
import type { SiteSetting } from "../lib/strapi";
import { whatsappHref } from "../lib/whatsapp";
import styles from "./modals.module.css";

export type Ficha = {
  title?: string;
  description?: string;
  eyebrow?: string;
  imageSrc?: string;
  imageAlt?: string;
  specs?: string;
};

export function FichaModal({
  ficha,
  settings,
  onClose,
}: {
  ficha: Ficha | null;
  settings: SiteSetting;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (ficha && !node.open) node.showModal();
    if (!ficha && node.open) node.close();
  }, [ficha]);

  const specs = ficha?.specs?.split("\n").map((line) => line.trim()).filter(Boolean) ?? [];
  const message = `${settings.whatsappMessage || "Hola Río Claro Maquinarias, quiero cotizar un proyecto."}\n\nEquipo: ${ficha?.title || ""}`;

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
    >
      {ficha ? (
        <div className={styles.ficha}>
          {ficha.imageSrc ? (
            <img src={ficha.imageSrc} alt={ficha.imageAlt || ficha.title || ""} />
          ) : null}
          <div className={styles.fichaBody}>
            <button className={styles.close} type="button" onClick={onClose}>
              Cerrar
            </button>
            {ficha.eyebrow ? <p className={styles.kicker}>{ficha.eyebrow}</p> : null}
            <h2 id={titleId}>{ficha.title}</h2>
            {ficha.description ? <p>{ficha.description}</p> : null}
            {specs.length > 0 ? (
              <ul className={styles.specs}>
                {specs.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            ) : null}
            <Button href={whatsappHref(settings.whatsappNumber, message)} withArrow={false}>
              Cotizar este equipo
            </Button>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
