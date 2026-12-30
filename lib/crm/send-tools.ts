// Mensajes que el profesional revisa y envía él mismo por WhatsApp. No envía ni guarda nada.
export interface EstimateItem { concept: string; amount: string }

export function parseAmount(value: string): number | null {
  let clean = value.replace(/[$\s]/g, "");
  // Coma o punto con 1-2 cifras al final son decimales; en grupos de 3 son miles.
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(clean)) clean = clean.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(clean)) clean = clean.replace(/,/g, "");
  else clean = clean.replace(/^(\d+),(\d{1,2})$/, "$1.$2");
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  const amount = Number(clean);
  return amount > 0 && amount <= 1_000_000 ? amount : null;
}

const money = (amount: number) => `$${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const greeting = (name: string | null) => `Hola${name?.trim() ? ` ${name.trim().split(/\s+/)[0]}` : ""},`;

/** Devuelve null si falta algún concepto o monto válido. */
export function estimateMessage(name: string | null, items: EstimateItem[]): string | null {
  const rows = items.filter(item => item.concept.trim() || item.amount.trim());
  if (!rows.length) return null;
  let total = 0;
  const lines: string[] = [];
  for (const row of rows) {
    const amount = parseAmount(row.amount);
    if (!row.concept.trim() || amount === null) return null;
    total += Math.round(amount * 100);
    lines.push(`• ${row.concept.trim()}: ${money(amount)}`);
  }
  return [greeting(name), "este es tu presupuesto:", "", ...lines, "", `Total: ${money(total / 100)}`, "", "Avísame si tienes preguntas o quieres agendar."].join("\n");
}

/** Solo enlaces https de Google para dejar reseñas. */
export function reviewLink(value: string): string | null {
  try {
    const url = new URL(value.trim());
    const allowed = ["g.page", "search.google.com", "maps.app.goo.gl", "www.google.com", "maps.google.com"];
    return url.protocol === "https:" && !url.username && !url.password && allowed.includes(url.hostname) ? url.href : null;
  } catch {
    return null;
  }
}

export function reviewMessage(name: string | null, link: string): string | null {
  const url = reviewLink(link);
  return url ? `${greeting(name)} gracias por confiar en mi trabajo. Si quieres contar cómo te fue, puedes dejar tu reseña en Google aquí:\n${url}` : null;
}

/** wa.me con el número del cliente; sin número, WhatsApp deja elegir el contacto. */
export function whatsappUrl(phone: string | null, message: string): string {
  const digits = (phone ?? "").replace(/\D/g, "");
  const number = digits.length === 10 ? `1${digits}` : digits.length >= 11 && digits.length <= 15 ? digits : "";
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
