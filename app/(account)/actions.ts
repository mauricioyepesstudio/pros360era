"use server";

import { revalidatePath } from "next/cache";
import {
  completeRoadmapItem,
  recordLifeEvent,
  removeLifeEvent,
  saveOnboardingResponse,
  updateProfileFields,
} from "@/lib/account/persistence";
import {
  completeOpportunity,
  consentAndRouteOpportunity,
  createQualifiedOpportunity,
  declineOpportunity,
  markOpportunityContacted,
} from "@/lib/opportunities/persistence";
import { approveApplicationProfile, approveExistingProfile, updateApplicationStatus, type ProfessionalApplicationStatus } from "@/lib/admin/persistence";
import { updateMyProfessionalProfile } from "@/lib/professional/self-profile";
import type { RoadmapCategory, UserProfile } from "@/data/account/types";
import type { ConsentDataCategory, DeclineReason, IntentReadiness } from "@/data/opportunities/types";
import type { ConsultationMode, ProfessionalProfileSelfUpdate } from "@/data/professional/types";

export async function completeRoadmapItemAction(catalogItemId: string) {
  const result = await completeRoadmapItem(catalogItemId);
  revalidatePath("/dashboard");
  revalidatePath("/roadmap");
  revalidatePath("/plan-credito");
  return result;
}

export async function toggleLifeEventAction(catalogEventId: string, category: RoadmapCategory, active: boolean) {
  const result = active ? await recordLifeEvent(catalogEventId, category) : await removeLifeEvent(catalogEventId);
  revalidatePath("/dashboard");
  return result;
}

/**
 * Called once, client-side, the first time an account page mounts after a
 * successful signup/login that followed the public onboarding flow. Persists
 * the raw onboarding answers plus the profile fields that map cleanly onto
 * `profiles` columns. The deterministic roadmap engine still owns
 * recommendation logic — this only saves what the user told us.
 */
export async function syncOnboardingAction(
  answers: Record<string, unknown>,
  selectedNeeds: RoadmapCategory[],
  profileUpdates: {
    currentStage?: UserProfile["currentStage"];
    businessStatus?: UserProfile["businessStatus"];
    employment?: UserProfile["employment"];
  },
) {
  const onboardingResult = await saveOnboardingResponse(answers, selectedNeeds);
  const profileResult = await updateProfileFields(profileUpdates);
  revalidatePath("/dashboard");
  revalidatePath("/profile");
  revalidatePath("/roadmap");
  return { onboardingResult, profileResult };
}

/**
 * Milestone 04C — thin wrappers over the Milestone 04B lifecycle RPCs.
 * These do not re-check who is allowed to call them: complete_opportunity
 * and decline_opportunity (0008) each re-verify the caller's exact
 * authority from auth.uid() themselves and reject anything else. This
 * file's only job is to invoke the right RPC and revalidate the pages that
 * read its result — the database remains the sole authority.
 *
 * "Mark contacted" is free again (2-dic-2026): the $25 connection fee is
 * retired in favor of the 60-day trial + plans model. It calls 0008's
 * mark_opportunity_contacted, which re-verifies ownership, state and expiry.
 * Requires migration 20261202150000 (re-grant to authenticated) applied.
 */
export async function markOpportunityContactedAction(opportunityId: string): Promise<{ ok: true } | { error: string }> {
  const result = await markOpportunityContacted(opportunityId);
  if (!result.saved) return { error: "No se pudo marcar como contactado. Intenta de nuevo." };
  revalidatePath("/panel-profesional/oportunidades");
  revalidatePath("/conexiones");
  return { ok: true };
}

export async function completeOpportunityAction(opportunityId: string) {
  const result = await completeOpportunity(opportunityId);
  revalidatePath("/conexiones");
  return result;
}

export async function declineOpportunityAction(opportunityId: string, reason: DeclineReason) {
  const result = await declineOpportunity(opportunityId, reason);
  revalidatePath("/conexiones");
  revalidatePath("/panel-profesional/oportunidades");
  return result;
}

/**
 * Milestone 04D — step 1 of the previously-missing "start an opportunity"
 * flow (see docs/EVOLUSA-OPPORTUNITY-EXPERIENCE.md's "What remains
 * deferred"). Thin wrapper, same shape as every other action in this file:
 * createQualifiedOpportunity (lib/opportunities/persistence.ts) is the one
 * that actually calls the SECURITY DEFINER RPC and re-derives every
 * authoritative field server-side — this action never sees or forwards
 * anything beyond what the member typed into the form.
 */
export async function createOpportunityAction(
  needId: string,
  city: string | null,
  preferredConsultationMode: ConsultationMode,
  readiness: IntentReadiness,
) {
  const result = await createQualifiedOpportunity(needId, city, preferredConsultationMode, readiness);
  if (!result.saved) return { saved: false as const, reason: result.reason };
  return {
    saved: true as const,
    opportunityId: result.opportunityId,
    matchedProfessionalCount: result.matchedProfessionalCount,
    matchedProfessional: result.matchedProfessional,
  };
}

/**
 * Milestone 04D — step 2. No professionalProfileId parameter, matching
 * consentAndRouteOpportunity's own signature: the only professional that
 * can ever be consented to is the one create_qualified_opportunity already
 * matched and stored on the opportunity row itself.
 */
export async function consentAndRouteOpportunityAction(opportunityId: string, dataCategories: readonly ConsentDataCategory[]) {
  const result = await consentAndRouteOpportunity(opportunityId, dataCategories);
  revalidatePath("/conexiones");
  return result.saved ? { saved: true as const } : { saved: false as const, reason: result.reason };
}

/**
 * Admin dashboard (0016) — same thin-wrapper shape as everything above.
 * admin_update_application_status re-checks profiles.role = 'ADMIN' itself;
 * this action never trusts the client on who's allowed to call it.
 */
export async function updateApplicationStatusAction(applicationId: string, status: ProfessionalApplicationStatus) {
  const result = await updateApplicationStatus(applicationId, status);
  revalidatePath("/admin");
  return result;
}

/**
 * Self-service professional profile editor (/panel-profesional/perfil).
 * Same thin-wrapper shape as every other action here: updateMyProfessionalProfile
 * (lib/professional/self-profile.ts) scopes the write to auth.uid() itself via
 * update_own_professional_profile (0005) — this action never trusts the
 * client on whose row is being changed, and never accepts slug/category/
 * is_approved (ProfessionalProfileSelfUpdate's type excludes them).
 */
export async function updateMyProfessionalProfileAction(fields: ProfessionalProfileSelfUpdate) {
  const result = await updateMyProfessionalProfile(fields);
  if (result.saved) {
    revalidatePath("/panel-profesional/perfil");
    revalidatePath("/profesionales", "layout");
    revalidatePath("/conexiones");
  }
  return result;
}

export async function approveApplicationProfileAction(applicationId: string) {
  const result = await approveApplicationProfile(applicationId);
  if (result.saved) {
    revalidatePath("/admin");
    revalidatePath("/panel-profesional", "layout");
    revalidatePath("/dashboard/professional");
    revalidatePath("/profesionales", "layout");
    revalidatePath("/conexiones");
  }
  return result;
}

export async function approveExistingProfileAction(profileId: string, expectedCategory: string, reason: string) {
  const result = await approveExistingProfile(profileId, expectedCategory, reason);
  if (result.saved) {
    revalidatePath("/admin");
    revalidatePath("/panel-profesional", "layout");
    revalidatePath("/dashboard/professional");
    revalidatePath("/profesionales", "layout");
    revalidatePath("/conexiones");
  }
  return result;
}
