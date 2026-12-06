"use client";

import { whatsappHref } from "../lib/whatsapp";
import styles from "./WhatsAppFloat.module.css";

export function WhatsAppFloat({
  number,
  message,
}: {
  number?: string | null;
  message?: string | null;
}) {
  return (
    <a
      className={styles.float}
      href={whatsappHref(number, message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribir por WhatsApp"
    >
      <svg viewBox="0 0 24 24" aria-hidden>
        <path d="M12.04 2a9.9 9.9 0 0 0-8.52 14.94L2 22l5.2-1.36A9.9 9.9 0 1 0 12.04 2Zm0 1.8a8.1 8.1 0 0 1 6.9 12.3 8.1 8.1 0 0 1-9.5 2.2l-.55-.3-3.08.8.82-3-.34-.58A8.1 8.1 0 0 1 12.04 3.8Zm-2.5 3.2c-.2 0-.5.07-.7.35-.2.28-.8.78-.8 1.9s.82 2.2.93 2.35c.12.15 1.62 2.58 4 3.52 1.97.78 2.37.62 2.8.58.43-.04 1.38-.56 1.57-1.1.2-.54.2-1 .14-1.1-.06-.1-.22-.15-.46-.28-.24-.12-1.38-.68-1.6-.76-.21-.08-.37-.12-.53.12-.15.24-.6.76-.74.92-.13.15-.27.17-.5.06-.24-.12-1-.37-1.9-1.17-.7-.63-1.18-1.4-1.32-1.64-.13-.24-.01-.37.1-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.15.04-.29-.02-.4-.06-.12-.53-1.3-.73-1.78-.19-.46-.38-.4-.53-.4Z" />
      </svg>
    </a>
  );
}
