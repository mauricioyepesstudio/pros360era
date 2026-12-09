/**
 * Oferta pública para profesionales (revisión del 9-dic-2026, en borrador).
 *
 * Decisiones registradas que este módulo presenta en el sitio:
 * - ARM = Agencia de Relaciones con Medios: cada profesional tiene su
 *   propia ARM con 4 agentes dedicados y una Fase 0 de archivo de marca.
 * - El Planner sugiere 10 ideas de contenido por semana y por profesional;
 *   es solo un planificador, no un publicador automático.
 * - Planes a medida por cotización, sin precio fijo publicado. Las tarifas
 *   $29/$79/$149 que muestra lib/professional-plans.ts están marcadas como
 *   desactualizadas en la memoria del proyecto y NO se presentan aquí.
 * - Oferta fundador de $840 y sesión de incorporación opcional de $100.
 * - Piloto de 60 días decidido el 9-dic-2026: EVOLUSA paga campañas de
 *   generación de leads durante el piloto, con un tope por piloto todavía
 *   por definir.
 * - Nunca "verificado": siempre "perfil aprobado". Las categorías
 *   reguladas requieren credencial oficial.
 *
 * Este módulo solo contiene texto de la oferta. No cobra, no crea pagos
 * y no cambia ranking, elegibilidad ni verificación de identidad.
 */

export const ARM_NAME = "Agencia de Relaciones con Medios";

export type ArmAgentId = "planner" | "creativo" | "distribucion" | "analista";

export type ArmAgent = {
  id: ArmAgentId;
  name: string;
  role: string;
};

export const ARM_AGENTS: readonly ArmAgent[] = [
  {
    id: "planner",
    name: "Planner",
    role: "Planea el contenido de la semana según tus servicios, tu zona y tu público.",
  },
  {
    id: "creativo",
    name: "Creativo",
    role: "Prepara borradores de piezas con tu marca y tu voz, para que los revises antes de publicar.",
  },
  {
    id: "distribucion",
    name: "Distribución",
    role: "Prepara la publicación en tus canales conectados, siempre con tu autorización.",
  },
  {
    id: "analista",
    name: "Analista",
    role: "Revisa qué generó consultas y propone qué repetir y qué ajustar.",
  },
] as const;

export const ARM_PHASE_ZERO =
  "Fase 0: archivo de marca. Antes de crear contenido reunimos tu identidad visual, tus servicios, tu zona, tu tono y tus recursos. Sin archivo de marca no arranca tu ARM.";

/** Ideas de contenido que el Planner sugiere por profesional y por semana. */
export const PLANNER_WEEKLY_IDEAS = 10;

export const PLANNER_NOTE =
  "El Planner sugiere 10 ideas de contenido por semana para cada profesional. Es solo un planificador: nada se publica sin tu revisión y tu autorización.";

export const FOUNDER_OFFER_USD = 840;

export const ONBOARDING_SESSION_USD = 100;

export const OFFER_COPY = {
  quotation:
    "Planes a medida por cotización. No hay precio fijo publicado: el alcance y el precio se acuerdan según tu negocio.",
  founderOffer:
    "Oferta fundador de $840 para la puesta en marcha: archivo de marca y configuración inicial de tu ARM. El alcance exacto se confirma en tu cotización y el plan mensual va por cotización.",
  onboardingSession:
    "Sesión de incorporación opcional de $100: una sesión para dejar configurados tu perfil, tus canales y tu primer plan de contenido.",
  pilot:
    "Piloto de 60 días: usas los servicios digitales disponibles, sin tarjeta. Durante el piloto, EVOLUSA paga campañas para traerte leads, con un tope de gasto por piloto todavía por definir. Al terminar escoges tu plan; nada se cobra sin que lo elijas.",
  approval:
    "Perfil aprobado significa que revisamos tu perfil en la plataforma; no es una verificación de identidad ni de licencias. Las categorías reguladas requieren credencial oficial: por ejemplo, un notario debe tener su comisión notarial vigente en Florida.",
} as const;

/** Todo el texto público de la oferta, para verificar que nunca diga "verificado" ni muestre precios desactualizados. */
export const OFFER_PUBLIC_COPY: readonly string[] = [
  ARM_NAME,
  ARM_PHASE_ZERO,
  PLANNER_NOTE,
  OFFER_COPY.quotation,
  OFFER_COPY.founderOffer,
  OFFER_COPY.onboardingSession,
  OFFER_COPY.pilot,
  OFFER_COPY.approval,
  ...ARM_AGENTS.map((agent) => `${agent.name}: ${agent.role}`),
];

/**
 * Enlace de WhatsApp para pedir la oferta fundador. Solo acepta el número
 * oficial de EVOLUSA (wa.me); no envía ningún mensaje por sí mismo.
 */
export function founderOfferQuoteUrl(base: string): string {
  if (!/^https:\/\/wa\.me\/\d{8,15}$/.test(base)) throw Error("Invalid business contact");
  return (
    base +
    "?text=" +
    encodeURIComponent("Hola, quiero la oferta fundador de $840 para profesionales de EVOLUSA. ¿Me confirman el alcance?")
  );
}
