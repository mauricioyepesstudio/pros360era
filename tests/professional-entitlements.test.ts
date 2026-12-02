import assert from "node:assert/strict";
import { test } from "node:test";
import { hasProfessionalEntitlement, trialDaysLeft } from "../lib/professional-entitlements.ts";
import { PROFESSIONAL_BILLING_ENABLED, PROFESSIONAL_PLANS, TRIAL_DURATION_DAYS } from "../lib/professional-plans.ts";
import { CONNECTION_FEE_ENABLED } from "../lib/stripe/config.ts";

test("the $25 connection fee is retired and plan billing stays off", () => {
  assert.equal(CONNECTION_FEE_ENABLED, false);
  assert.equal(PROFESSIONAL_BILLING_ENABLED, false);
  assert.equal(TRIAL_DURATION_DAYS, 60);
  assert.equal(PROFESSIONAL_PLANS[0].monthlyUsd, 0);
});

test("unassigned accounts receive no entitlements", () => {
  assert.equal(hasProfessionalEntitlement(null, "public_profile"), false);
});

test("the 60-day trial includes every digital service until it ends", () => {
  const trial = { plan: "trial", status: "trial", trialEndsAt: "2027-01-31T00:00:00Z" } as const;
  for (const e of ["website", "dedicated_ai", "graphic_proposals", "basic_automations", "crm"] as const) {
    assert.equal(hasProfessionalEntitlement(trial, e, new Date("2026-12-15")), true, e);
  }
  assert.equal(hasProfessionalEntitlement(trial, "crm", new Date("2027-02-01")), false);
});

test("legacy pilot rows count as the trial", () => {
  const pilot = { plan: "pilot", status: "pilot", trialEndsAt: "2027-01-04T00:00:00Z" } as const;
  assert.equal(hasProfessionalEntitlement(pilot, "dedicated_ai", new Date("2026-12-02")), true);
});

test("a paid plan cannot unlock anything while billing is off", () => {
  assert.equal(hasProfessionalEntitlement({ plan: "business", status: "active" }, "dedicated_ai"), false);
});

test("billing-exempt people keep full access after the trial", () => {
  const exempt = { plan: "pilot", status: "pilot", trialEndsAt: "2026-01-01T00:00:00Z", billingExempt: true } as const;
  assert.equal(hasProfessionalEntitlement(exempt, "dedicated_ai", new Date("2027-06-01")), true);
});

test("trial days left", () => {
  assert.equal(trialDaysLeft("2026-12-12T00:00:00Z", new Date("2026-12-02T00:00:00Z")), 10);
  assert.equal(trialDaysLeft("2026-11-01T00:00:00Z", new Date("2026-12-02T00:00:00Z")), 0);
  assert.equal(trialDaysLeft(null), 0);
});
