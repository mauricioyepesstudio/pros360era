/**
 * Notification integration point for profile inquiries.
 *
 * The inquiry is always persisted first by submit_professional_inquiry().
 * If EVOLUSA_INQUIRY_NOTIFICATION_WEBHOOK_URL is configured in the server
 * environment, we POST a minimal, non-PII event so an already-approved
 * provider/automation can alert the professional (email/WhatsApp) and link
 * back to the bandeja. No provider is bundled and no cost is incurred by
 * this code: without the env var it is a documented no-op and the request
 * remains visible in the professional CRM/ARM.
 *
 * Payload intentionally excludes name, email, phone and summary.
 */
export type InquiryNotificationResult = "not_configured" | "accepted" | "failed";

export async function notifyProfessionalOfInquiry(input: {
  receiptId: string;
  professionalSlug: string;
  service: string;
}): Promise<InquiryNotificationResult> {
  const url = process.env.EVOLUSA_INQUIRY_NOTIFICATION_WEBHOOK_URL;
  if (!url) return "not_configured";
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return "failed";
    const token = process.env.EVOLUSA_INQUIRY_NOTIFICATION_WEBHOOK_TOKEN;
    const response = await fetch(parsed, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        type: "evolusa.profile_inquiry.created",
        receiptId: input.receiptId,
        professionalSlug: input.professionalSlug,
        service: input.service,
        bandejaUrl: "https://evolusa.us/crm/leads",
      }),
      signal: AbortSignal.timeout(5000),
    });
    return response.ok ? "accepted" : "failed";
  } catch {
    return "failed";
  }
}
