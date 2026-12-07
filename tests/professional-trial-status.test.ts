import assert from "node:assert/strict";
import { test } from "node:test";
import { describeTrialStatus, trialStatusCopy, TRIAL_ENDING_WARNING_DAYS } from "../lib/professional-trial-status.ts";

const now = new Date("2026-12-07T13:00:00Z");

test("no subscription row shows nothing", () => {
  assert.deepEqual(describeTrialStatus(null, now), { kind: "none" });
  assert.equal(trialStatusCopy({ kind: "none" }), null);
});

test("exempt professionals never see a countdown", () => {
  const s = describeTrialStatus({ plan: "pilot", status: "pilot", trialEndsAt: "2026-12-10T00:00:00Z", billingExempt: true }, now);
  assert.deepEqual(s, { kind: "exempt" });
  assert.equal(trialStatusCopy(s)?.label, "Acceso completo sin costo");
});

test("an active trial shows days left and its end date", () => {
  const s = describeTrialStatus({ plan: "pilot", status: "pilot", trialEndsAt: "2027-02-05T05:00:00Z" }, now);
  assert.equal(s.kind, "trial");
  const copy = trialStatusCopy(s);
  assert.equal(copy?.tone, "ok");
  assert.match(copy!.label, /te quedan 60 días/);
  assert.match(copy!.label, /5 de febrero/);
});

test("the last days of the trial are a warning", () => {
  const s = describeTrialStatus({ plan: "trial", status: "trial", trialEndsAt: "2026-12-10T13:00:00Z" }, now);
  assert.equal(s.kind, "ending");
  assert.ok(s.kind === "ending" && s.daysLeft <= TRIAL_ENDING_WARNING_DAYS);
  assert.equal(trialStatusCopy(s)?.tone, "warn");
  assert.match(trialStatusCopy(s)!.label, /termina en 3 días/);
});

test("one day left uses the singular", () => {
  const s = describeTrialStatus({ plan: "trial", status: "trial", trialEndsAt: "2026-12-08T00:00:00Z" }, now);
  assert.match(trialStatusCopy(s)!.label, /en 1 día /);
});

test("an ended or dateless trial asks to choose a plan", () => {
  assert.equal(describeTrialStatus({ plan: "pilot", status: "pilot", trialEndsAt: "2026-12-01T00:00:00Z" }, now).kind, "expired");
  assert.equal(describeTrialStatus({ plan: "pilot", status: "pilot", trialEndsAt: null }, now).kind, "expired");
});

test("with billing off a paid plan row is not shown as active", () => {
  assert.equal(describeTrialStatus({ plan: "professional", status: "active" }, now).kind, "expired");
});

test("the copy makes no result or income promises", () => {
  const all = [
    trialStatusCopy({ kind: "trial", daysLeft: 30, endsAt: "2027-01-06T00:00:00Z" }),
    trialStatusCopy({ kind: "ending", daysLeft: 2, endsAt: "2026-12-09T00:00:00Z" }),
    trialStatusCopy({ kind: "expired", endsAt: null }),
    trialStatusCopy({ kind: "exempt" }),
  ].map((c) => `${c?.label} ${c?.cta}`.toLowerCase());
  for (const text of all) assert.doesNotMatch(text, /garantiz|clientes nuevos|ingresos|ganar|\$/);
});
