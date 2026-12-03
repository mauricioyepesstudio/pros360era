import test from "node:test";
import assert from "node:assert/strict";
import { liveNeeds, needs } from "../data/needs/catalog.ts";
import { loginReturnPath, parseNeedParam } from "../lib/opportunities/need-param.ts";

const liveIds = liveNeeds.map((need) => need.id);

test("a live need in the link is preselected (case-insensitive)", () => {
  assert.equal(parseNeedParam("WEBSITE", liveIds), "WEBSITE");
  assert.equal(parseNeedParam(" crm_setup ", liveIds), "CRM_SETUP");
  assert.equal(parseNeedParam(["BRANDING", "WEBSITE"], liveIds), "BRANDING");
});

test("unknown, empty or not-live needs fall back to the form default", () => {
  assert.equal(parseNeedParam(undefined, liveIds), null);
  assert.equal(parseNeedParam("", liveIds), null);
  assert.equal(parseNeedParam("<script>", liveIds), null);
  const notLive = needs.filter((need) => !need.liveInDatabase).map((need) => need.id);
  for (const id of notLive) assert.equal(parseNeedParam(id, liveIds), null, `${id} must not be selectable`);
});

test("regulated needs are never preselectable from a public link", () => {
  for (const need of needs.filter((n) => n.regulated)) {
    assert.equal(parseNeedParam(need.id, liveIds) === need.id && !need.liveInDatabase, false);
  }
  assert.equal(parseNeedParam("NOTARIZE_DOCUMENT", liveIds), null);
});

test("login keeps the query only for allowlisted paths", () => {
  assert.equal(loginReturnPath("/conexiones/nueva", "?necesidad=WEBSITE"), "/conexiones/nueva?necesidad=WEBSITE");
  assert.equal(loginReturnPath("/videollamada-inicial", "?t=1"), "/videollamada-inicial?t=1");
  assert.equal(loginReturnPath("/dashboard", "?x=1"), "/dashboard");
});
