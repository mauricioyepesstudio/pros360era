import { createHash } from "node:crypto";
import { z } from "zod";
import { PUBLIC_REQUEST_NEEDS, type PublicRequestNeedId } from "./needs.ts";

/**
 * "Pedir un profesional sin crear cuenta": what a visitor may send and how the
 * server cleans it before calling submit_public_service_request (service_role
 * only). Only live, non-regulated needs are accepted here; regulated services
 * never enter through this public form.
 */
export const PUBLIC_REQUEST_CONSENT_VERSION = "EVOLUSA_PUBLIC_REQUEST_V1" as const;

/** Seconds a real person needs at least to fill the form; faster posts are bots. */
export const MIN_FILL_SECONDS = 3;

const needIds = PUBLIC_REQUEST_NEEDS.map((need) => need.id) as [PublicRequestNeedId, ...PublicRequestNeedId[]];

/** Keeps digits and a leading +; a 10-digit number is read as a US number. */
export function normalizeWhatsapp(raw: string): string | null {
  const digits = raw.trim().replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length >= 11 && digits.length <= 15) return `+${digits}`;
  return null;
}

/** Only a same-site path like /servicios-miami; anything else is dropped. */
export function safeSourcePath(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  return /^\/[A-Za-z0-9/_-]{0,120}$/.test(raw) ? raw : null;
}

/** Only a short lowercase campaign tag like miami-request. */
export function safeCampaign(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const value = raw.trim().toLowerCase();
  return /^[a-z0-9-]{1,60}$/.test(value) ? value : null;
}

export const publicRequestInput = z
  .object({
    needId: z.enum(needIds),
    name: z.string().trim().min(2).max(120),
    whatsapp: z.string().trim().min(7).max(30),
    email: z.union([z.string().trim().toLowerCase().email().max(254), z.literal("")]).optional(),
    city: z.string().trim().min(2).max(80),
    summary: z.string().trim().max(600).optional(),
    consent: z.literal(true),
    /** Honeypot: hidden field a person never fills. */
    website: z.string().max(200).optional(),
    /** Milliseconds since the form was shown. */
    elapsedMs: z.number().int().min(0).max(86_400_000),
    sourcePath: z.string().max(200).optional(),
    utmCampaign: z.string().max(100).optional(),
  })
  .strict();

export type PublicRequestInput = z.infer<typeof publicRequestInput>;

export function looksLikeBot(input: Pick<PublicRequestInput, "website" | "elapsedMs">): boolean {
  return Boolean(input.website && input.website.trim()) || input.elapsedMs < MIN_FILL_SECONDS * 1000;
}

/**
 * The raw IP is never stored. The hash changes every day (UTC), which is all
 * the hourly limit needs, and it cannot be reversed to the address.
 */
export function hashRequestIp(ip: string, salt: string, now = new Date()): string {
  const day = now.toISOString().slice(0, 10);
  return createHash("sha256").update(`${salt}|${day}|${ip}`).digest("hex");
}

/** First address in x-forwarded-for (set by Vercel), else x-real-ip. */
export function clientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headers.get("x-real-ip")?.trim() || "unknown";
}

export type PublicRequestRpcArgs = {
  p_need_id: PublicRequestNeedId;
  p_name: string;
  p_whatsapp: string;
  p_email: string | null;
  p_city: string;
  p_summary: string | null;
  p_consent: true;
  p_source_path: string | null;
  p_utm_campaign: string | null;
  p_ip_hash: string;
};

/** Builds the RPC arguments, or null when the WhatsApp number is not usable. */
export function toRpcArgs(input: PublicRequestInput, ipHash: string): PublicRequestRpcArgs | null {
  const whatsapp = normalizeWhatsapp(input.whatsapp);
  if (!whatsapp) return null;
  return {
    p_need_id: input.needId,
    p_name: input.name,
    p_whatsapp: whatsapp,
    p_email: input.email ? input.email : null,
    p_city: input.city,
    p_summary: input.summary ? input.summary : null,
    p_consent: true,
    p_source_path: safeSourcePath(input.sourcePath),
    p_utm_campaign: safeCampaign(input.utmCampaign),
    p_ip_hash: ipHash,
  };
}
