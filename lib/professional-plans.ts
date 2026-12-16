/**
 * Modelo de cobro a profesionales (decisión del dueño, 2-dic-2026):
 * el profesional se registra, prueba TODOS los servicios digitales durante
 * 60 días y después escoge un plan. Reemplaza la tarifa de $25 por conexión,
 * que queda retirada (ver lib/stripe/config.ts).
 *
 * Precios mensuales confirmados por el dueño el 2-dic-2026 ("listo hagale").
 * El cobro de planes
 * está apagado: ningún pago se crea mientras PROFESSIONAL_BILLING_ENABLED
 * sea false. Ningún plan altera ranking, elegibilidad ni identity_verified.
 */
export type ProfessionalPlanId = "trial" | "starter" | "professional" | "business";

export type ProfessionalPlan = {
  id: ProfessionalPlanId;
  name: string;
  monthlyUsd: number;
  description: string;
  features: readonly string[];
};

export const TRIAL_DURATION_DAYS = 60;

/** Lo que el profesional prueba completo durante los 60 días. */
export const TRIAL_INCLUDED_SERVICES: readonly string[] = [
  "Perfil y página web profesional",
  "Asistente de IA para tu perfil y contenido (borradores que tú revisas)",
  "Propuestas gráficas y contenido para redes",
  "Automatizaciones de seguimiento (en preparación)",
  "CRM para organizar tus clientes y oportunidades",
  "Planner de publicaciones y reportes",
];

/**
 * Aviso corto de la prueba para la entrada del embudo (/aplicar-profesional).
 * Mismo alcance que /profesionales/planes: sin tarjeta, nada se cobra sin que
 * el profesional elija un plan, sin promesa de clientes ni ingresos.
 */
export const TRIAL_APPLY_NOTE = {
  eyebrow: `Prueba completa · ${TRIAL_DURATION_DAYS} días`,
  title: "Aplica gratis y prueba todo antes de escoger.",
  body: `Si tu perfil se aprueba, usas durante ${TRIAL_DURATION_DAYS} días los servicios digitales disponibles para profesionales, sin tarjeta. Al terminar escoges un plan solo si lo necesitas; nada se cobra sin que lo elijas.`,
  disclaimer: "Ningún plan cambia tu posición en EVOLUSA ni verifica tu identidad o credenciales. No garantizamos clientes ni ingresos.",
  href: "/profesionales/planes#prueba",
  linkLabel: "Ver la prueba y los planes",
} as const;

export const PROFESSIONAL_PLANS: readonly ProfessionalPlan[] = [
  {
    id: "trial",
    name: "Prueba completa",
    monthlyUsd: 0,
    description: `Los servicios digitales disponibles durante ${TRIAL_DURATION_DAYS} días, sin tarjeta.`,
    features: TRIAL_INCLUDED_SERVICES,
  },
  {
    id: "starter",
    name: "Starter",
    monthlyUsd: 29,
    description: "Presencia profesional y captación inicial.",
    features: ["Perfil y página web", "Formulario de contacto", "Solicitudes", "Panel básico"],
  },
  {
    id: "professional",
    name: "Professional",
    monthlyUsd: 79,
    description: "Gestión de oportunidades y automatizaciones.",
    features: ["Todo Starter", "CRM", "Planner y propuestas gráficas", "Automatizaciones de seguimiento (en preparación)"],
  },
  {
    id: "business",
    name: "Business",
    monthlyUsd: 149,
    description: "Operación completa con asistente de IA para tu negocio.",
    features: ["Todo Professional", "Asistente de IA para tu negocio (borradores que tú revisas)", "Flujos avanzados", "Reportes", "Integraciones disponibles"],
  },
] as const;

/** Apagado hasta que el dueño confirme precios y configure Stripe Live. */
export const PROFESSIONAL_BILLING_ENABLED = false;
export const PROFESSIONAL_PRICING_STATUS = "confirmado" as const;

/**
 * Nunca se les cobra (regla del dueño): Miguel, Laura, Mauricio y Marie.
 * En la base se marca con professional_subscriptions.billing_exempt = true;
 * esta lista solo documenta la regla, no concede acceso por sí misma.
 */
export const BILLING_EXEMPT_PEOPLE = ["Miguel", "Laura", "Mauricio", "Marie"] as const;
