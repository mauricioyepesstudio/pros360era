import { PROFESSIONAL_BILLING_ENABLED, type ProfessionalPlanId } from "./professional-plans.ts";

export type ProfessionalEntitlement =
  | "public_profile"
  | "website"
  | "lead_inbox"
  | "crm"
  | "planner"
  | "graphic_proposals"
  | "basic_automations"
  | "dedicated_ai"
  | "advanced_workflows"
  | "reports"
  | "integrations";

const ALL: readonly ProfessionalEntitlement[] = [
  "public_profile",
  "website",
  "lead_inbox",
  "crm",
  "planner",
  "graphic_proposals",
  "basic_automations",
  "dedicated_ai",
  "advanced_workflows",
  "reports",
  "integrations",
];

const entitlements: Record<ProfessionalPlanId, readonly ProfessionalEntitlement[]> = {
  // La prueba de 60 días incluye TODO: el profesional prueba el servicio completo.
  trial: ALL,
  starter: ["public_profile", "website", "lead_inbox"],
  professional: ["public_profile", "website", "lead_inbox", "crm", "planner", "graphic_proposals", "basic_automations"],
  business: ALL,
};

export type ProfessionalSubscriptionSnapshot = {
  /** "pilot" es el valor heredado en la base; equivale a la prueba. */
  plan: ProfessionalPlanId | "pilot";
  status: "trial" | "pilot" | "active" | "past_due" | "canceled" | "expired";
  trialEndsAt?: string | null;
  billingExempt?: boolean;
};

function isTrial(s: ProfessionalSubscriptionSnapshot) {
  return s.plan === "trial" || s.plan === "pilot" || s.status === "trial" || s.status === "pilot";
}

/**
 * Usar solo con una suscripción leída del servidor (professional_subscriptions).
 * Nunca confiar en un plan enviado por el navegador o por user metadata.
 * - Exentos (billing_exempt): acceso completo siempre, nunca se les cobra.
 * - Prueba: acceso completo hasta trialEndsAt; al vencer, nada hasta escoger plan.
 * - Plan pagado: solo cuenta si el cobro está encendido y el estado es active.
 */
export function hasProfessionalEntitlement(
  snapshot: ProfessionalSubscriptionSnapshot | null,
  entitlement: ProfessionalEntitlement,
  now = new Date(),
): boolean {
  if (!snapshot) return false;
  if (snapshot.billingExempt) return ALL.includes(entitlement);
  if (isTrial(snapshot)) {
    if (!snapshot.trialEndsAt) return false;
    if (new Date(snapshot.trialEndsAt).getTime() <= now.getTime()) return false;
    return entitlements.trial.includes(entitlement);
  }
  if (!PROFESSIONAL_BILLING_ENABLED) return false;
  if (snapshot.status !== "active") return false;
  return entitlements[snapshot.plan as ProfessionalPlanId].includes(entitlement);
}

/** Días que le quedan a la prueba (0 si venció o no hay fecha). */
export function trialDaysLeft(trialEndsAt: string | null | undefined, now = new Date()): number {
  if (!trialEndsAt) return 0;
  const ms = new Date(trialEndsAt).getTime() - now.getTime();
  return ms > 0 ? Math.ceil(ms / 86_400_000) : 0;
}
