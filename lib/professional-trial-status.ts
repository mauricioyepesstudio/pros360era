import { trialDaysLeft, type ProfessionalSubscriptionSnapshot } from "./professional-entitlements.ts";
import { PROFESSIONAL_BILLING_ENABLED } from "./professional-plans.ts";

/**
 * Estado de la prueba de 60 días que ve el propio profesional en su panel.
 * Solo describe lo que ya dice su fila de professional_subscriptions (leída
 * en el servidor con su sesión): no cobra, no cambia el plan y no altera
 * ranking, elegibilidad ni identity_verified.
 */
export type TrialStatus =
  | { kind: "none" }
  | { kind: "exempt" }
  | { kind: "trial"; daysLeft: number; endsAt: string }
  | { kind: "ending"; daysLeft: number; endsAt: string }
  | { kind: "expired"; endsAt: string | null }
  | { kind: "plan"; plan: string };

/** Desde cuántos días antes del fin la prueba se marca como "por terminar". */
export const TRIAL_ENDING_WARNING_DAYS = 7;

export function describeTrialStatus(snapshot: ProfessionalSubscriptionSnapshot | null, now = new Date()): TrialStatus {
  if (!snapshot) return { kind: "none" };
  if (snapshot.billingExempt) return { kind: "exempt" };
  const inTrial = snapshot.plan === "trial" || snapshot.plan === "pilot" || snapshot.status === "trial" || snapshot.status === "pilot";
  if (inTrial) {
    const endsAt = snapshot.trialEndsAt ?? null;
    const daysLeft = trialDaysLeft(endsAt, now);
    if (!endsAt || daysLeft === 0) return { kind: "expired", endsAt };
    return daysLeft <= TRIAL_ENDING_WARNING_DAYS ? { kind: "ending", daysLeft, endsAt } : { kind: "trial", daysLeft, endsAt };
  }
  if (PROFESSIONAL_BILLING_ENABLED && snapshot.status === "active") return { kind: "plan", plan: snapshot.plan };
  return { kind: "expired", endsAt: snapshot.trialEndsAt ?? null };
}

/** Fecha corta en español con la hora de Florida, p. ej. "4 de enero". */
export function formatTrialEnd(endsAt: string): string {
  return new Intl.DateTimeFormat("es-US", { day: "numeric", month: "long", timeZone: "America/New_York" }).format(new Date(endsAt));
}

/** Texto del aviso del panel. null cuando no hay nada que mostrar. */
export function trialStatusCopy(status: TrialStatus): { label: string; tone: "ok" | "warn"; cta: string } | null {
  switch (status.kind) {
    case "trial":
      return { label: `Prueba completa: te quedan ${status.daysLeft} días (hasta el ${formatTrialEnd(status.endsAt)})`, tone: "ok", cta: "Ver planes" };
    case "ending":
      return {
        label: `Tu prueba termina en ${status.daysLeft} ${status.daysLeft === 1 ? "día" : "días"} (${formatTrialEnd(status.endsAt)})`,
        tone: "warn",
        cta: "Escoger mi plan",
      };
    case "expired":
      return { label: "Tu prueba terminó. Escoge un plan para seguir usando las herramientas.", tone: "warn", cta: "Ver planes" };
    case "exempt":
      return { label: "Acceso completo sin costo", tone: "ok", cta: "Ver planes" };
    default:
      return null;
  }
}
