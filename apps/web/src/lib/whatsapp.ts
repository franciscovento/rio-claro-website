export const WHATSAPP_PLACEHOLDER_NUMBER = "56900000000";

export const WHATSAPP_PLACEHOLDER_MESSAGE =
  "Hola Río Claro Maquinarias, quiero cotizar un proyecto.";

export function whatsappHref(number?: string | null, message?: string | null) {
  const digits = (number || WHATSAPP_PLACEHOLDER_NUMBER).replace(/\D/g, "");
  const text = message?.trim() || WHATSAPP_PLACEHOLDER_MESSAGE;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export type QuoteDraft = {
  nombre: string;
  empresa: string;
  correo: string;
  telefono: string;
  servicio: string;
  ubicacion: string;
  detalles: string;
};

export function quoteMessage(base: string, draft: QuoteDraft) {
  const lines = [
    base.trim(),
    "",
    `Nombre: ${draft.nombre}`,
    draft.empresa ? `Empresa: ${draft.empresa}` : "",
    `Correo: ${draft.correo}`,
    `Teléfono: ${draft.telefono}`,
    `Servicio: ${draft.servicio}`,
    `Ubicación de la obra: ${draft.ubicacion}`,
    draft.detalles ? `Detalles: ${draft.detalles}` : "",
  ].filter(Boolean);
  return lines.join("\n");
}
