import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getPreparedKit, getPreparedKitForProfileSlug, type PreparedKit } from "@/data/professional/prepared-kits";

/**
 * The signed-in professional's prepared kit. Primary source is app_metadata
 * (set by the admin at provisioning, not writable by users). Fallback for
 * existing accounts without that metadata: the slug of the user's OWN
 * professional_profiles row, read server-side under their session. The slug
 * is never client input and users cannot change it, so nobody can claim
 * another professional's kit.
 */
export async function getMyPreparedKit(): Promise<PreparedKit | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const fromMetadata = getPreparedKit(user.app_metadata?.prepared_kit);
  if (fromMetadata) return fromMetadata;

  const { data } = await supabase
    .from("professional_profiles")
    .select("slug")
    .eq("user_id", user.id)
    .maybeSingle();
  return getPreparedKitForProfileSlug(data?.slug);
}
