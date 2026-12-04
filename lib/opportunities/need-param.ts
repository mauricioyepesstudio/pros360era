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
