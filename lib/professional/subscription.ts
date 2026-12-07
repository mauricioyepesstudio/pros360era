import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ProfessionalSubscriptionSnapshot } from "@/lib/professional-entitlements";

/**
 * Lee la fila de professional_subscriptions del PROPIO profesional con su
 * sesión (política professionals_read_own_subscription; authenticated solo
 * tiene SELECT). Nunca usa service role ni confía en datos del navegador.
 * Devuelve null si no hay Supabase, sesión, perfil o fila: el panel
 * simplemente no muestra el aviso.
 */
export async function getMyProfessionalSubscription(): Promise<ProfessionalSubscriptionSnapshot | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase.from("professional_profiles").select("id").eq("user_id", user.id).maybeSingle();
  if (!profile) return null;

  const { data, error } = await supabase
    .from("professional_subscriptions")
    .select("plan, status, pilot_ends_at, billing_exempt")
    .eq("professional_profile_id", profile.id as string)
    .maybeSingle();
  if (error || !data) return null;

  return {
    plan: data.plan as ProfessionalSubscriptionSnapshot["plan"],
    status: data.status as ProfessionalSubscriptionSnapshot["status"],
    trialEndsAt: (data.pilot_ends_at as string | null) ?? null,
    billingExempt: Boolean(data.billing_exempt),
  };
}
