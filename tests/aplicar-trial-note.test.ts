import test from "node:test";
import assert from "node:assert/strict";
import { TRIAL_APPLY_NOTE, TRIAL_DURATION_DAYS } from "../lib/professional-plans.ts";

test("trial note on /aplicar-profesional matches the published trial and promises nothing", () => {
  const text = [TRIAL_APPLY_NOTE.eyebrow, TRIAL_APPLY_NOTE.title, TRIAL_APPLY_NOTE.body, TRIAL_APPLY_NOTE.disclaimer].join(" ");
  assert.ok(TRIAL_APPLY_NOTE.body.includes(`${TRIAL_DURATION_DAYS} días`));
  assert.ok(TRIAL_APPLY_NOTE.body.includes("sin tarjeta"));
  assert.ok(TRIAL_APPLY_NOTE.body.includes("nada se cobra sin que lo elijas"));
  assert.ok(TRIAL_APPLY_NOTE.disclaimer.includes("No garantizamos clientes ni ingresos"));
  assert.equal(TRIAL_APPLY_NOTE.href, "/profesionales/planes#prueba");
  for (const banned of ["$", "verificado", "notar", "garantizado", "100%"]) {
    assert.ok(!text.includes(banned), banned);
  }
});
