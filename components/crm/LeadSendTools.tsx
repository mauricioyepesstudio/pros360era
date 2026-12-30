"use client";
import { useEffect, useState } from "react";
import { estimateMessage, reviewMessage, whatsappUrl, type EstimateItem } from "@/lib/crm/send-tools";

const LINK_KEY = "evolusa-review-link";
const field = "mt-1 block w-full rounded-lg border p-3";
const send = "inline-flex min-h-11 items-center rounded-lg bg-[var(--brand-blue)] px-5 font-bold text-white";

export default function LeadSendTools({ name, phone }: { name: string | null; phone: string | null }) {
  const [items, setItems] = useState<EstimateItem[]>([{ concept: "", amount: "" }]);
  const [link, setLink] = useState("");
  useEffect(() => {
    // Lectura diferida: el enlace se recuerda solo en este navegador.
    const timer = setTimeout(() => { try { setLink(localStorage.getItem(LINK_KEY) ?? ""); } catch {} }, 0);
    return () => clearTimeout(timer);
  }, []);
  const estimate = estimateMessage(name, items);
  const review = reviewMessage(name, link);
  const update = (index: number, patch: Partial<EstimateItem>) => setItems(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));

  return <div className="max-w-xl space-y-5">
    <section aria-labelledby="estimate-title" className="rounded-xl border border-[var(--border)] bg-white p-6">
      <h2 id="estimate-title" className="font-bold">Enviar presupuesto</h2>
      {items.map((item, i) => <div key={i} className="mt-3 flex gap-3">
        <label className="flex-1 text-sm font-semibold">Concepto<input value={item.concept} maxLength={120} onChange={event => update(i, { concept: event.target.value })} className={field} /></label>
        <label className="w-32 text-sm font-semibold">Monto (USD)<input value={item.amount} inputMode="decimal" maxLength={12} onChange={event => update(i, { amount: event.target.value })} className={field} /></label>
      </div>)}
      {items.length < 8 && <button type="button" onClick={() => setItems([...items, { concept: "", amount: "" }])} className="mt-2 min-h-11 font-bold text-[var(--brand-blue)]">Agregar concepto</button>}
      {estimate ? <><pre className="mt-3 whitespace-pre-wrap rounded-lg bg-[var(--sky-surface)] p-4 font-sans text-sm">{estimate}</pre><a href={whatsappUrl(phone, estimate)} target="_blank" rel="noreferrer" className={`mt-3 ${send}`}>Abrir en WhatsApp</a></>
        : <p className="mt-2 text-sm text-[var(--muted)]">Escribe cada concepto con su monto para ver el mensaje.</p>}
    </section>
    <section aria-labelledby="review-title" className="rounded-xl border border-[var(--border)] bg-white p-6">
      <h2 id="review-title" className="font-bold">Pedir reseña</h2>
      <label className="mt-3 block text-sm font-semibold">Tu enlace de reseñas de Google<input type="url" value={link} placeholder="https://g.page/r/…/review" onChange={event => { setLink(event.target.value); try { localStorage.setItem(LINK_KEY, event.target.value); } catch {} }} className={field} /></label>
      {review ? <a href={whatsappUrl(phone, review)} target="_blank" rel="noreferrer" className={`mt-3 ${send}`}>Pedir reseña por WhatsApp</a>
        : <p className="mt-2 text-sm text-[var(--muted)]">Pega el enlace que Google te da en tu Perfil de Negocio.</p>}
    </section>
    <p className="text-sm text-[var(--muted)]">Revisas y envías tú desde WhatsApp. EVOLUSA no envía ni guarda estos mensajes.</p>
  </div>;
}
