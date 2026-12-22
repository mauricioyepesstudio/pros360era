import type { PreparedKit } from "../../data/professional/prepared-kits.ts";
import { publicWhatsAppUrl } from "./profile-links.ts";

/**
 * "Tu sistema en EVOLUSA": the honest state of every piece of a professional's
 * system, built only from their own rows. No projected metrics, no claimed
 * connections: WhatsApp shows assisted attention (keyword + ready scripts)
 * and only claims a public contact when a valid wa.me link is saved.
 * Relative imports only so tests can load it under plain `node --test`.
 */

export type SystemItemStatus = "ACTIVO" | "LISTO" | "POR_ACTIVAR" | "EN_PREPARACION";

export type SystemItem = {
  id: string;
  title: string;
  status: SystemItemStatus;
  statusLabel: string;
  detail: string;
  href: string;
};

export type SystemOverviewInput = {
  profile: {
    slug: string;
    isApproved: boolean;
    isAcceptingClients: boolean;
    bookingUrl: string | null;
    whatsappUrl: string | null | undefined;
  } | null;
  kit: PreparedKit | null;
  opportunitiesTotal: number;
  opportunitiesWaiting: number;
  weeklyPending: number;
  plannerAvailable: boolean;
  instagramActive: boolean;
  instagramUsername: string | null;
  businessComplete: boolean;
};

const labels: Record<SystemItemStatus, string> = {
  ACTIVO: "Activo",
  LISTO: "Listo para revisar",
  POR_ACTIVAR: "Por activar",
  EN_PREPARACION: "En preparación",
};

function item(id: string, title: string, status: SystemItemStatus, detail: string, href: string): SystemItem {
  return { id, title, status, statusLabel: labels[status], detail, href };
}

export function buildSystemOverview(input: SystemOverviewInput): SystemItem[] {
  const { profile, kit } = input;
  const whatsappPublic = publicWhatsAppUrl(profile?.whatsappUrl);
  const keyword = kit?.system.whatsappKeyword ?? null;
  const creatives = kit?.creatives.concepts.length ?? 0;

  return [
    item(
      "perfil",
      "Tu perfil publicado",
      profile?.isApproved ? "ACTIVO" : "EN_PREPARACION",
      profile
        ? profile.isApproved
          ? `Perfil aprobado${profile.isAcceptingClients ? " y aceptando clientes" : ""}. Los miembros te encuentran en el directorio.`
          : "Tu perfil está en revisión. Cuando se apruebe, aparecerás en el directorio como perfil aprobado."
        : "Todavía no encontramos tu perfil profesional.",
      "/panel-profesional/perfil",
    ),
    item(
      "oportunidades",
      "Oportunidades",
      input.opportunitiesWaiting > 0 ? "LISTO" : "ACTIVO",
      input.opportunitiesTotal === 0
        ? "Sin oportunidades por ahora. Cuando un miembro empareje contigo, aparecerá aquí con lo que autorizó compartir."
        : `${input.opportunitiesWaiting} por contactar de ${input.opportunitiesTotal}.`,
      "/panel-profesional/oportunidades",
    ),
    item(
      "crm",
      "Clientes y seguimiento (CRM)",
      "ACTIVO",
      "Tu pipeline propio: contactos, conversaciones y próxima acción por cliente, sin mezclar tus clientes con los de nadie.",
      "/crm",
    ),
    item(
      "planner",
      "Planner y contenido",
      input.weeklyPending > 0 ? "LISTO" : input.plannerAvailable ? "ACTIVO" : "EN_PREPARACION",
      input.weeklyPending > 0
        ? `${input.weeklyPending} propuestas de esta semana esperando tu aprobación. Nada se publica sin tu visto bueno.`
        : "Tu calendario de contenido con propuestas semanales para aprobar antes de publicar.",
      "/panel-profesional/planner",
    ),
    item(
      "creativos",
      "Creativos de tu marca",
      creatives > 0 ? "LISTO" : "EN_PREPARACION",
      creatives > 0
        ? `${creatives} conceptos en ${kit!.creatives.formats.length} formato(s), listos para revisar y descargar.`
        : "Tus piezas propias están en preparación. Mientras tanto, las propuestas semanales del planner llevan tu contenido.",
      "/panel-profesional/creativos",
    ),
    item(
      "agenda",
      "Agenda y reservas",
      profile?.bookingUrl ? "ACTIVO" : "POR_ACTIVAR",
      profile?.bookingUrl
        ? "Tu enlace de reservas está guardado y se ofrece a tus oportunidades."
        : "Guarda tu enlace de reservas para que tus oportunidades agenden directo contigo.",
      "/panel-profesional/agenda",
    ),
    item(
      "redes",
      "Redes conectadas",
      input.instagramActive ? "ACTIVO" : "POR_ACTIVAR",
      input.instagramActive
        ? `Instagram conectado${input.instagramUsername ? `: @${input.instagramUsername}` : ""}. Tu planner puede publicar en tu cuenta.`
        : "Conecta tu Instagram para publicar desde tu planner y recibir comentarios en tu CRM.",
      "/panel-profesional/redes",
    ),
    item(
      "whatsapp",
      keyword ? `Atención WhatsApp ES/EN · ${keyword}` : "Atención WhatsApp ES/EN",
      whatsappPublic ? "ACTIVO" : "POR_ACTIVAR",
      whatsappPublic
        ? `Contacto público activo en tu perfil. Guion listo en español e inglés${keyword ? ` con la palabra ${keyword}` : ""}; las respuestas son asistidas, todavía no hay bandeja automática.`
        : `Guion listo en español e inglés${keyword ? ` con la palabra ${keyword}` : ""}. Guarda tu enlace de WhatsApp en tu perfil para activar el contacto directo; las respuestas serán asistidas, sin bandeja automática por ahora.`,
      "/panel-profesional/perfil",
    ),
    item(
      "automatizaciones",
      "Automatizaciones",
      input.plannerAvailable ? "ACTIVO" : "EN_PREPARACION",
      "Avisos dentro de tu panel: propuestas por revisar, publicaciones vencidas o fallidas y seguimiento de clientes. No se envían correos ni mensajes automáticos a tus clientes por ahora.",
      "/panel-profesional/planner",
    ),
  ];
}

/** ARM dedicado, mapped to the real tools above — no invented metrics. */
export function buildArmRoles(input: SystemOverviewInput): { role: string; detail: string; href: string }[] {
  const creatives = input.kit?.creatives.concepts.length ?? 0;
  return [
    {
      role: "Planner",
      detail: input.weeklyPending > 0 ? `${input.weeklyPending} propuestas esperando tu aprobación.` : "Propuestas semanales y calendario de contenido.",
      href: "/panel-profesional/planner",
    },
    {
      role: "Creativo",
      detail: creatives > 0 ? `${creatives} conceptos de tu marca listos para revisar.` : "Piezas de tu marca en preparación; propuestas semanales activas.",
      href: "/panel-profesional/creativos",
    },
    {
      role: "Distribución",
      detail: input.instagramActive ? "Instagram conectado para publicar desde tu planner." : "Conecta tu Instagram para distribuir tu contenido.",
      href: "/panel-profesional/redes",
    },
    {
      role: "Analista",
      detail: "Oportunidades, clientes y seguimiento medibles en tu panel, sin cifras inventadas.",
      href: "/crm",
    },
  ];
}
