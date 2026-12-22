/**
 * Preselect a need in /conexiones/nueva from a public link
 * (e.g. /conexiones/nueva?necesidad=WEBSITE). Only needs the live database can
 * route are accepted; anything else falls back to the form default. This only
 * preselects an option: the member still reviews, chooses and consents.
 */
export const NEED_QUERY_PARAM = "necesidad" as const;

export function parseNeedParam<T extends string>(
  value: string | string[] | undefined | null,
  liveNeedIds: readonly T[],
): T | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return null;
  const candidate = raw.trim().toUpperCase();
  return (liveNeedIds as readonly string[]).includes(candidate) ? (candidate as T) : null;
}

/** Protected paths whose query string survives the login redirect. */
const KEEP_QUERY_ON_LOGIN = new Set(["/videollamada-inicial", "/conexiones/nueva"]);

export function loginReturnPath(pathname: string, search: string): string {
  return pathname + (KEEP_QUERY_ON_LOGIN.has(pathname) ? search : "");
}

type NeedLike = {
  id: string;
  labelEs: string;
  regulated: boolean;
  liveInDatabase: boolean;
  possibleProfessionalCategories: readonly string[];
};

/**
 * Live, non-regulated needs a public profile can point to for its category, so
 * "Solicitar servicio en EVOLUSA" opens /conexiones/nueva with the need already
 * chosen instead of an empty form. Regulated needs are never offered here.
 */
export function needsForProfessionalCategory<T extends NeedLike>(
  category: string | null | undefined,
  allNeeds: readonly T[],
): T[] {
  if (!category) return [];
  return allNeeds.filter(
    (need) => need.liveInDatabase && !need.regulated && need.possibleProfessionalCategories.includes(category),
  );
}

/** Public link to start a request with one need preselected. */
export function newRequestHref(needId: string, campaign = "profile-request"): string {
  const query = new URLSearchParams({
    [NEED_QUERY_PARAM]: needId,
    utm_source: "evolusa",
    utm_medium: "organic",
    utm_campaign: campaign,
  });
  return `/conexiones/nueva?${query.toString()}`;
}

/**
 * Live, non-regulated needs a public page (directory, landing) can offer as
 * "start a request" buttons when the visitor doesn't know which professional
 * to pick. Regulated or not-yet-live needs are never offered.
 */
export function publicRequestNeeds<T extends NeedLike>(allNeeds: readonly T[]): T[] {
  return allNeeds.filter((need) => need.liveInDatabase && !need.regulated);
}

/**
 * Live, non-regulated needs a Roadmap item may link to, in the item's order.
 * Unknown, not-live or regulated ids are dropped, so a card never offers a
 * request the database would reject or a regulated service.
 */
export function needsForRoadmapItem<T extends NeedLike>(
  connectNeedIds: readonly string[] | undefined,
  allNeeds: readonly T[],
): T[] {
  if (!connectNeedIds?.length) return [];
  return connectNeedIds
    .map((id) => allNeeds.find((need) => need.id === id))
    .filter((need): need is T => Boolean(need && need.liveInDatabase && !need.regulated));
}
