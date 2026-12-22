import test from "node:test";
import assert from "node:assert/strict";
import { needs } from "../data/needs/catalog.ts";
import { needsForRoadmapItem, newRequestHref } from "../lib/opportunities/need-param.ts";
import { previewProfile } from "../data/account/foundation.ts";
import { generateAccountRoadmap } from "../lib/account/roadmap-engine.ts";

test("roadmap links keep the item's order and only live, non-regulated needs", () => {
  const ids = needsForRoadmapItem(["WEBSITE", "NOTARIZE_DOCUMENT", "NOPE", "BRANDING"], needs).map((n) => n.id);
  assert.deepEqual(ids, ["WEBSITE", "BRANDING"]);
});

test("no ids means no need links (the card keeps its general link)", () => {
  assert.deepEqual(needsForRoadmapItem(undefined, needs), []);
  assert.deepEqual(needsForRoadmapItem([], needs), []);
});

test("every connectNeedIds in the roadmap catalog is live and not regulated", () => {
  const roadmap = generateAccountRoadmap({ ...previewProfile, selectedNeeds: [...previewProfile.selectedNeeds, "MARKETING"] });
  const all = [...roadmap.completed, ...roadmap.now, ...roadmap.upcoming, ...roadmap.later];
  assert.ok(all.some((item) => item.id === "marketing-foundation" && item.connectNeedIds?.length), "marketing card lists its needs");
  for (const item of all) {
    if (!item.connectNeedIds) continue;
    assert.ok(item.connectHref, `${item.id} needs a live connection to list needs`);
    assert.equal(needsForRoadmapItem(item.connectNeedIds, needs).length, item.connectNeedIds.length, `${item.id} lists a need that cannot be requested`);
  }
});

test("roadmap request links carry their own campaign", () => {
  assert.equal(
    newRequestHref("CRM_SETUP", "roadmap-request"),
    "/conexiones/nueva?necesidad=CRM_SETUP&utm_source=evolusa&utm_medium=organic&utm_campaign=roadmap-request",
  );
});
