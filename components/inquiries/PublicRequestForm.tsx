"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { PUBLIC_REQUEST_NEEDS, type PublicRequestNeedId } from "@/lib/public-requests/needs";

type Result = { kind: "assigned"; professionalName: string | null } | { kind: "received" } | { kind: "error"; message: string };

const input =
  "mt-2 w-full rounded-xl border border-[var(--border)] bg-white p-3 font-normal text-[var(--brand-navy)]";

/**
 * Pide un profesional sin crear cuenta. Sends to /api/solicitudes; the server
 * assigns one compatible professional and the request lands in that
 * professional's CRM. Only non-regulated needs are offered.
 */
export default function PublicRequestForm({
  defaultNeed = "WEBSITE",
  sourcePath,
  utmCampaign,
}: {
  defaultNeed?: PublicRequestNeedId;
  sourcePath: string;
  utmCampaign: string;
}) {
  const shownAt = useRef<number | null>(null);
  useEffect(() => {
    shownAt.current = Date.now();
  }, []);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [form, setForm] = useState({
    needId: defaultNeed as PublicRequestNeedId,
    name: "",
    whatsapp: "",
    email: "",
    city: "",
    summary: "",
    consent: false,
    website: "",
  });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !form.consent) return;
    setPending(true);
    try {
      const response = await fetch("/api/solicitudes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...form,
          consent: true,
          summary: form.summary || undefined,
          website: form.website || undefined,
          elapsedMs: shownAt.current === null ? 0 : Math.max(0, Date.now() - shownAt.current),
          sourcePath,
          utmCampaign,
        }),
      });
      const body = await response.json().catch(() => ({}));
      if (response.ok && body.status === "assigned") setResult({ kind: "assigned", professionalName: body.professionalName ?? null });
      else if (response.ok) setResult({ kind: "received" });
      else setResult({ kind: "error", message: body.error ?? "No pudimos guardar tu solicitud. Intenta de nuevo." });
    } catch {
      setResult({ kind: "error", message: "No pudimos confirmar el envío. Revisa tu conexión e intenta de nuevo." });
    } finally {
      setPending(false);
    }
  }

  if (result?.kind === "assigned" || result?.kind === "received") {
    return (
      <div role="status" className="max-w-2xl text-[var(--brand-navy)]">
        <CheckCircle2 size={34} className="text-[#1d6b3a]" aria-hidden="true" />
        <h3 className="mt-4 text-2xl font-bold">Recibimos tu solicitud</h3>
        <p className="mt-3 leading-7 text-[var(--muted)]">
          {result.kind === "assigned" && result.professionalName
            ? `La compartimos con ${result.professionalName}, que trabaja este tipo de servicio, para que pueda contactarte por WhatsApp.`
            : "La revisamos y buscamos un profesional compatible con tu ciudad y tu idioma."}{" "}
          EVOLUSA no garantiza disponibilidad ni resultados.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid max-w-3xl gap-5" aria-label="Pedir un profesional">
      <fieldset disabled={pending} className="grid min-w-0 gap-5">
        <div>
          <p className="text-sm font-semibold text-[var(--brand-navy)]">¿Qué necesitas?</p>
          <div className="mt-3 flex flex-wrap gap-3">
            {PUBLIC_REQUEST_NEEDS.map((need) => (
              <label
                key={need.id}
                className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border-2 px-5 font-bold ${
                  form.needId === need.id
                    ? "border-[var(--brand-navy)] bg-[var(--brand-navy)] text-white"
                    : "border-[var(--brand-navy)] text-[var(--brand-navy)]"
                }`}
              >
                <input
                  type="radio"
                  name="needId"
                  value={need.id}
                  checked={form.needId === need.id}
                  onChange={() => setForm({ ...form, needId: need.id })}
                  className="sr-only"
                />
                {need.labelEs}
              </label>
            ))}
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="text-sm font-semibold text-[var(--brand-navy)]">
            Nombre
            <input required minLength={2} maxLength={120} autoComplete="name" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} className={input} placeholder="Tu nombre" />
          </label>
          <label className="text-sm font-semibold text-[var(--brand-navy)]">
            WhatsApp
            <input required type="tel" minLength={7} maxLength={30} autoComplete="tel" value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} className={input} placeholder="305 555 0123" />
          </label>
          <label className="text-sm font-semibold text-[var(--brand-navy)]">
            Ciudad
            <input required minLength={2} maxLength={80} autoComplete="address-level2" value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })} className={input} placeholder="Miami, Doral, Hialeah…" />
          </label>
          <label className="text-sm font-semibold text-[var(--brand-navy)]">
            Correo (opcional)
            <input type="email" maxLength={254} autoComplete="email" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} className={input} placeholder="nombre@correo.com" />
          </label>
        </div>
        <label className="text-sm font-semibold text-[var(--brand-navy)]">
          Cuéntanos en una frase (opcional)
          <textarea maxLength={600} rows={3} value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })} className={`${input} resize-y`}
            placeholder="Ej.: tengo una panadería y quiero una página para recibir pedidos." />
        </label>
        {/* Trampa para bots: una persona no ve ni llena este campo. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Sitio web
            <input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
          </label>
        </div>
        <label className="flex items-start gap-3 text-sm leading-6 text-[var(--brand-navy)]">
          <input required type="checkbox" checked={form.consent}
            onChange={(e) => setForm({ ...form, consent: e.target.checked })} className="mt-1 size-4 shrink-0" />
          <span>
            Autorizo a EVOLUSA a guardar estos datos y compartirlos <strong>con un solo profesional</strong> compatible
            con lo que necesito, para que me contacte. No autorizo mensajes promocionales automáticos.
          </span>
        </label>
      </fieldset>
      {!pending && result?.kind === "error" ? (
        <p role="alert" className="text-sm font-semibold text-[var(--brand-red-strong)]">{result.message}</p>
      ) : null}
      <div>
        <button type="submit" disabled={pending || !form.consent}
          className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--brand-red-strong)] px-6 font-bold text-white hover:bg-[#a90016] disabled:cursor-not-allowed disabled:opacity-50">
          {pending ? "Enviando…" : "Pedir un profesional"} <ArrowRight size={18} aria-hidden="true" />
        </button>
        <p className="mt-3 text-xs text-[var(--muted)]">Sin crear cuenta. No pedimos documentos, contraseñas ni números de identificación.</p>
      </div>
    </form>
  );
}
