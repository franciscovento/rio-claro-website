"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { formatPhone } from "../lib/phone";
import { whatsappHref } from "../lib/whatsapp";
import styles from "./ContactBand.module.css";

const DEFAULT_ADDRESS = "Monseñor Francisco Valdés Subercaseaux N°40, Villarrica";

type ContactDraft = {
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string;
  mensaje: string;
};

const EMPTY: ContactDraft = {
  nombre: "",
  apellido: "",
  correo: "",
  telefono: "",
  mensaje: "",
};

function contactMessage(base: string, draft: ContactDraft) {
  return [
    base.trim(),
    "",
    `Nombre: ${draft.nombre} ${draft.apellido}`.trim(),
    `Correo: ${draft.correo}`,
    `Teléfono: ${draft.telefono}`,
    draft.mensaje ? `Mensaje: ${draft.mensaje}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export function ContactBand({
  phone,
  whatsappNumber,
  whatsappMessage,
  address = DEFAULT_ADDRESS,
}: {
  phone?: string | null;
  whatsappNumber?: string | null;
  whatsappMessage?: string | null;
  address?: string | null;
}) {
  const [draft, setDraft] = useState<ContactDraft>(EMPTY);
  const displayPhone = formatPhone(phone);
  const direct = whatsappHref(whatsappNumber, whatsappMessage);
  const place = address?.trim() || DEFAULT_ADDRESS;
  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(`${place}, Chile`)}&z=17&hl=es&output=embed`;

  function set<K extends keyof ContactDraft>(key: K, value: string) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const message = contactMessage(whatsappMessage || "", draft);
    window.open(whatsappHref(whatsappNumber, message), "_blank", "noopener,noreferrer");
  }

  return (
    <div className={styles.band}>
      <form className={styles.form} onSubmit={onSubmit}>
        <label>
          <span>Nombre</span>
          <input
            required
            name="nombre"
            autoComplete="given-name"
            value={draft.nombre}
            placeholder="Juan"
            onChange={(event) => set("nombre", event.target.value)}
          />
        </label>
        <label>
          <span>Apellido</span>
          <input
            required
            name="apellido"
            autoComplete="family-name"
            value={draft.apellido}
            placeholder="Pérez"
            onChange={(event) => set("apellido", event.target.value)}
          />
        </label>
        <label>
          <span>Email</span>
          <input
            required
            type="email"
            name="correo"
            autoComplete="email"
            value={draft.correo}
            placeholder="contacto@empresa.cl"
            onChange={(event) => set("correo", event.target.value)}
          />
        </label>
        <label>
          <span>Teléfono</span>
          <input
            required
            type="tel"
            name="telefono"
            autoComplete="tel"
            value={draft.telefono}
            placeholder="+56 9"
            onChange={(event) => set("telefono", event.target.value)}
          />
        </label>
        <label>
          <span>Mensaje</span>
          <textarea
            required
            name="mensaje"
            rows={4}
            value={draft.mensaje}
            placeholder="Cuéntanos sobre tu proyecto o consulta"
            onChange={(event) => set("mensaje", event.target.value)}
          />
        </label>
        <button className={styles.submit} type="submit">
          Enviar
        </button>
      </form>

      <div className={styles.panel}>
        <aside className={styles.aside}>
          <div className={styles.asideCopy}>
            <h3>¿Necesitas respuesta inmediata?</h3>
            <p>Escríbenos directamente por WhatsApp o llama a nuestra oficina.</p>
          </div>
          <a className={styles.phone} href={direct} target="_blank" rel="noreferrer">
            <span className={styles.phoneIcon} aria-hidden>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6.6 4.8c.4-.4 1-.5 1.5-.3l2.2.9c.5.2.8.7.7 1.2l-.4 2.1a1 1 0 0 1-.6.7l-.9.4a11.5 11.5 0 0 0 5.2 5.2l.4-.9a1 1 0 0 1 .7-.6l2.1-.4c.5-.1 1 .2 1.2.7l.9 2.2c.2.5.1 1.1-.3 1.5l-1.2 1.2c-.4.4-1 .6-1.6.5C10.2 19.4 4.6 13.8 3.9 7.2c-.1-.6.1-1.2.5-1.6L6.6 4.8Z"
                />
              </svg>
            </span>
            <span>{displayPhone}</span>
          </a>
        </aside>
        <div className={styles.map}>
          <iframe
            title={`Mapa: ${place}`}
            src={mapSrc}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
          <p className={styles.mapAddress}>{place}</p>
        </div>
      </div>
    </div>
  );
}
