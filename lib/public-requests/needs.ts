/** Client-safe list of the needs a visitor can request without an account (live, non-regulated only). */
export const PUBLIC_REQUEST_NEEDS = [
  { id: "WEBSITE", labelEs: "Quiero un sitio web" },
  { id: "BRANDING", labelEs: "Quiero definir mi marca" },
  { id: "CRM_SETUP", labelEs: "Quiero organizar mis clientes" },
] as const;

export type PublicRequestNeedId = (typeof PUBLIC_REQUEST_NEEDS)[number]["id"];
