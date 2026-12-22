import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { PreparedKit } from "@/data/professional/prepared-kits";
import { buildArmRoles, buildSystemOverview, type SystemItemStatus, type SystemOverviewInput } from "@/lib/professional/system-overview";

const statusClasses: Record<SystemItemStatus, string> = {
  ACTIVO: "bg-green-50 text-green-700",
  LISTO: "bg-[var(--role-pro-soft)] text-[var(--role-pro-strong)]",
  POR_ACTIVAR: "bg-amber-50 text-amber-700",
  EN_PREPARACION: "bg-white text-[var(--muted)] ring-1 ring-[var(--border)]",
};

/**
 * "Tu sistema en EVOLUSA" — every piece of the professional's system with its
 * real state, inside the existing panel structure/cards. WhatsApp scripts are
 * shown ready to use; assisted attention is never dressed up as an automatic
 * inbox.
 */
export default function ProfessionalSystemOverview({ input, kit }: { input: SystemOverviewInput; kit: PreparedKit | null }) {
  const items = buildSystemOverview(input);
  const arm = buildArmRoles(input);

  return (
    <section aria-labelledby="tu-sistema" className="space-y-4">
      <div>
        <h2 id="tu-sistema" className="text-sm font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
          Tu sistema en EVOLUSA
        </h2>
        {kit ? <p className="mt-1 text-sm text-[var(--muted)]">{kit.system.focus} Sin costo para ti en esta etapa.</p> : null}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((entry) => (
          <Link
            key={entry.id}
            href={entry.href}
            className="group flex flex-col rounded-[var(--radius-lg)] border border-[var(--border)] bg-white p-4 transition hover:border-[var(--role-pro-strong)] sm:p-5"
          >
            <span className="flex items-center justify-between gap-2">
              <span className="font-bold text-[var(--brand-navy)]">{entry.title}</span>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${statusClasses[entry.status]}`}>{entry.statusLabel}</span>
            </span>
            <span className="mt-2 flex-1 text-sm leading-6 text-[var(--muted)]">{entry.detail}</span>
            <span className="mt-3 inline-flex items-center text-sm font-bold text-[var(--brand-navy)]">
              Abrir <ArrowRight aria-hidden size={16} className="ml-1 transition group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </div>

      {kit ? (
        <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-white p-5">
          <h3 className="font-bold text-[var(--brand-navy)]">Tu guion de WhatsApp · palabra clave {kit.system.whatsappKeyword}</h3>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Listo para usar cuando alguien te escriba. Atención asistida: tú apruebas y envías; todavía no hay respuestas automáticas ni bandeja conectada.
          </p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div className="rounded-[var(--radius-md)] bg-[var(--role-pro-soft)] p-4">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--role-pro-strong)]">Español</p>
              <p className="mt-2 text-sm leading-6 text-[var(--brand-navy)]">{kit.system.whatsappScriptEs}</p>
            </div>
            <div className="rounded-[var(--radius-md)] bg-[var(--role-pro-soft)] p-4">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--role-pro-strong)]">English</p>
              <p className="mt-2 text-sm leading-6 text-[var(--brand-navy)]">{kit.system.whatsappScriptEn}</p>
            </div>
          </div>
        </div>
      ) : null}

      <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-white p-5">
        <h3 className="font-bold text-[var(--brand-navy)]">Tu ARM dedicado</h3>
        <p className="mt-1 text-sm text-[var(--muted)]">Cuatro funciones trabajando sobre tu perfil, con las herramientas reales de arriba.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {arm.map((entry) => (
            <Link key={entry.role} href={entry.href} className="rounded-[var(--radius-md)] bg-[var(--role-pro-soft)] p-4 transition hover:opacity-90">
              <p className="font-bold text-[var(--brand-navy)]">{entry.role}</p>
              <p className="mt-1 text-sm leading-6 text-[var(--muted)]">{entry.detail}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
