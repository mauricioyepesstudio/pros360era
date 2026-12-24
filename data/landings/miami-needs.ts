/**
 * Páginas de búsqueda local por necesidad (/servicios-miami/<slug>).
 * Solo necesidades vivas y NO reguladas del catálogo (data/needs/catalog.ts):
 * cada página lleva a /conexiones/nueva con la necesidad ya elegida.
 * Copia revisada con data/compliance/claims.ts: sin precios, sin cifras,
 * sin promesas de resultado ni de asignación ("guaranteed-outcome" prohibido).
 */
import type { NeedId } from "../needs/catalog.ts";

export type MiamiNeedLanding = {
  slug: string;
  needId: NeedId;
  title: string;
  description: string;
  h1: string;
  intro: string;
  /** Lo que conviene tener a mano antes de pedir el servicio (orientación operativa). */
  prepare: readonly string[];
  cta: string;
};

export const miamiNeedLandings = [
  {
    slug: "sitio-web",
    needId: "WEBSITE",
    title: "Diseño de sitio web para negocios en Miami, en español | EVOLUSA",
    description:
      "¿Tu negocio en Miami necesita un sitio web nuevo o mejorar el que tiene? Cuéntanos qué necesitas en EVOLUSA y te mostramos una opción compatible con tu ciudad y tu idioma.",
    h1: "Un sitio web para tu negocio en Miami, explicado en español.",
    intro:
      "Si tu negocio no tiene página o la que tiene no explica bien lo que ofreces, registra tu necesidad. Buscamos un profesional de marketing aprobado en EVOLUSA que trabaje en Florida.",
    prepare: [
      "Qué vendes y a quién se lo vendes.",
      "Si ya tienes dominio, redes sociales o una página anterior.",
      "Fotos o logo que ya uses con tus clientes.",
      "Qué quieres que haga la persona que visita tu página (llamar, escribir, reservar).",
    ],
    cta: "Quiero un sitio web",
  },
  {
    slug: "marca",
    needId: "BRANDING",
    title: "Identidad de marca para negocios en Miami, en español | EVOLUSA",
    description:
      "Define el nombre, el mensaje y la imagen de tu negocio en Miami con un profesional de marketing aprobado en EVOLUSA. Registra tu necesidad en español.",
    h1: "Define la marca de tu negocio en Miami.",
    intro:
      "Una marca clara ayuda a que tus clientes entiendan quién eres y qué ofreces. Registra tu necesidad y buscamos un profesional de marketing aprobado en EVOLUSA que trabaje en Florida.",
    prepare: [
      "El nombre de tu negocio y cómo lo presentas hoy.",
      "Tres palabras que describan cómo quieres que te vean tus clientes.",
      "Ejemplos de marcas que te gustan y por qué.",
      "Dónde se verá la marca: redes, local, vehículos, tarjetas.",
    ],
    cta: "Quiero definir mi marca",
  },
  {
    slug: "seguimiento-de-clientes",
    needId: "CRM_SETUP",
    title: "Organizar el seguimiento de clientes de tu negocio en Miami | EVOLUSA",
    description:
      "¿Pierdes clientes porque no das seguimiento a tiempo? Registra en EVOLUSA que quieres organizar contactos y oportunidades, en español, con un profesional de operaciones aprobado.",
    h1: "Organiza el seguimiento de los clientes de tu negocio.",
    intro:
      "Si tus contactos están repartidos entre el teléfono, el correo y papeles, registra tu necesidad. Buscamos un profesional de operaciones de negocio aprobado en EVOLUSA que trabaje en Florida.",
    prepare: [
      "Por dónde te llegan hoy los clientes (llamadas, WhatsApp, redes, referidos).",
      "Dónde guardas sus datos ahora.",
      "Qué pasos sigues desde el primer contacto hasta la venta.",
      "Quién de tu equipo da el seguimiento.",
    ],
    cta: "Quiero organizar mis clientes",
  },
] as const satisfies readonly MiamiNeedLanding[];

export function getMiamiNeedLanding(slug: string): MiamiNeedLanding | undefined {
  return miamiNeedLandings.find((landing) => landing.slug === slug);
}
