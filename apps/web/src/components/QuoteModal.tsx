"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Logo } from "@rio-claro/ui";
import type { SiteSetting } from "../lib/strapi";
import { formatPhone } from "../lib/phone";
import { quoteMessage, whatsappHref, type QuoteDraft } from "../lib/whatsapp";
import styles from "./modals.module.css";

const EMPTY: QuoteDraft = {
  nombre: "",
  empresa: "",
  correo: "",
  telefono: "",
  servicio: "Arriendo de maquinaria pesada",
  ubicacion: "",
  detalles: "",
};

export function QuoteModal({
  open,
  settings,
  onClose,
}: {
  open: boolean;
  settings: SiteSetting;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [draft, setDraft] = useState<QuoteDraft>(EMPTY);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (open && !node.open) node.showModal();
    if (!open && node.open) node.close();
  }, [open]);

  function set<K extends keyof QuoteDraft>(key: K, value: string) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const message = quoteMessage(settings.whatsappMessage || "", draft);
    window.open(whatsappHref(settings.whatsappNumber, message), "_blank", "noopener,noreferrer");
    onClose();
  }

  const direct = whatsappHref(settings.whatsappNumber, settings.whatsappMessage);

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
      <div className={styles.quote}>
        <section className={styles.intro}>
          <div>
            <Logo tone="light" />
            <p className={styles.kicker}>Cotización de proyecto</p>
            <h2 id={titleId}>Construyamos el desarrollo de tu próxima obra.</h2>
            <p>
              Cuéntanos los requerimientos de tu proyecto. Un asesor técnico revisará la solicitud y te
              contactará para coordinar los detalles en terreno.
            </p>
          </div>
          <ul className={styles.points}>
            <li>
              <strong>Más de 10 años en el rubro</strong>
              <span>Trayectoria y conocimiento técnico en suelos de la zona lacustre.</span>
            </li>
            <li>
              <strong>Respuesta oportuna</strong>
              <span>Revisión y cotización técnica en menos de 24 horas hábiles.</span>
            </li>
            <li>
              <strong>Compromiso y certificación</strong>
              <span>Respaldo legal y ambiental en cada servicio, con retiro de escombros certificado.</span>
            </li>
          </ul>
        </section>
        <form className={styles.form} onSubmit={onSubmit}>
          <button className={styles.close} type="button" onClick={onClose}>
            Cerrar
          </button>
          <h3>Tus datos de contacto</h3>
          <div className={styles.grid}>
            <label>
              <span>Nombre completo <em>*</em></span>
              <input required value={draft.nombre} placeholder="Juan Pérez" onChange={(event) => set("nombre", event.target.value)} />
            </label>
            <label>
              <span>Empresa / constructora / inmobiliaria</span>
              <input value={draft.empresa} placeholder="Inmobiliaria Don Julio" onChange={(event) => set("empresa", event.target.value)} />
            </label>
            <label>
              <span>Correo electrónico <em>*</em></span>
              <input required type="email" value={draft.correo} placeholder="contacto@empresa.cl" onChange={(event) => set("correo", event.target.value)} />
            </label>
            <label>
              <span>Teléfono de contacto <em>*</em></span>
              <input required value={draft.telefono} placeholder="+56 9" onChange={(event) => set("telefono", event.target.value)} />
            </label>
            <label className={styles.full}>
              <span>Servicio principal requerido <em>*</em></span>
              <select required value={draft.servicio} onChange={(event) => set("servicio", event.target.value)}>
                <option>Arriendo de maquinaria pesada</option>
                <option>Movimiento de tierra</option>
                <option>Demoliciones y fundaciones</option>
                <option>Venta de áridos</option>
                <option>Retiro de escombros</option>
              </select>
            </label>
            <label className={styles.full}>
              <span>Ubicación de la obra <em>*</em></span>
              <input required value={draft.ubicacion} placeholder="Villarrica, Pucón, u otra comuna" onChange={(event) => set("ubicacion", event.target.value)} />
            </label>
            <label className={styles.full}>
              <span>Detalles adicionales de la faena</span>
              <textarea rows={4} value={draft.detalles} placeholder="Indícanos m³, tipo de equipos, plazos..." onChange={(event) => set("detalles", event.target.value)} />
            </label>
          </div>
          <div className={styles.submitRow}>
            <p className={styles.hint}>
              ¿Necesitas respuesta inmediata?{" "}
              <a className={styles.direct} href={direct} target="_blank" rel="noreferrer">
                {formatPhone(settings.phone)}
              </a>
            </p>
            <button className="rc-send" type="submit">
              Enviar
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
