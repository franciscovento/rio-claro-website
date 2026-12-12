const FALLBACK_PHONE = "+56 9 9600 0497";

/** Display form with the +56 prefix, wherever the number is stored. */
export function formatPhone(value?: string | null) {
  const raw = (value || "").trim();
  if (!raw) return FALLBACK_PHONE;
  if (raw.startsWith("+")) return raw;
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("56")) return `+${raw.replace(/^\+/, "")}`;
  return `+56 ${raw}`;
}

export function phoneTelHref(value?: string | null) {
  return `tel:${formatPhone(value).replace(/[^\d+]/g, "")}`;
}
