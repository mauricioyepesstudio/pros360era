import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/service";
import { clientIp, hashRequestIp, looksLikeBot, publicRequestInput, toRpcArgs } from "@/lib/public-requests/request";

/**
 * Public "pedir un profesional" form. No account needed. The service-role
 * client is used ONLY to call submit_public_service_request, which itself
 * validates, rate-limits and assigns; anon/authenticated have no grant on it.
 * Nothing is sent to anyone from here.
 */
export async function POST(request: NextRequest) {
  const parsed = publicRequestInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Revisa tus datos: nombre, WhatsApp, ciudad y la casilla de autorización." }, { status: 400 });
  }
  // Bots get the same answer as people so they learn nothing; nothing is stored.
  if (looksLikeBot(parsed.data)) return NextResponse.json({ status: "received" }, { status: 202 });

  const salt = process.env.PUBLIC_REQUEST_IP_SALT || process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabase = createSupabaseServiceRoleClient();
  if (!supabase || !salt) {
    return NextResponse.json({ error: "Las solicitudes no están disponibles en este momento. Intenta más tarde." }, { status: 503 });
  }

  const args = toRpcArgs(parsed.data, hashRequestIp(clientIp(request.headers), salt));
  if (!args) return NextResponse.json({ error: "Escribe un número de WhatsApp válido, con código de área." }, { status: 400 });

  try {
    const { data, error } = await supabase.rpc("submit_public_service_request", args);
    if (error) {
      if (error.message?.includes("RATE_LIMITED")) {
        return NextResponse.json({ error: "Ya recibimos varias solicitudes desde aquí. Intenta de nuevo más tarde." }, { status: 429 });
      }
      return NextResponse.json({ error: "No pudimos guardar tu solicitud. Intenta de nuevo." }, { status: 503 });
    }
    const row = (Array.isArray(data) ? data[0] : data) as
      | { status?: string; professional_name?: string | null; professional_slug?: string | null }
      | undefined;
    return NextResponse.json(
      {
        status: row?.status === "assigned" ? "assigned" : "received",
        professionalName: row?.status === "assigned" ? row.professional_name ?? null : null,
        professionalSlug: row?.status === "assigned" ? row.professional_slug ?? null : null,
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json({ error: "No pudimos guardar tu solicitud. Intenta de nuevo." }, { status: 503 });
  }
}
