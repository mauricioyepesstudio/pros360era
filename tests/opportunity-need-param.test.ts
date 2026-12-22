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
  const ids: readonly string[] = liveIds;
  for (const need of needs.filter((n) => n.regulated)) {
    assert.equal(parseNeedParam(need.id, ids), null, `${need.id} is regulated`);
  }
});

test("login keeps the query only for allowlisted paths", () => {
  assert.equal(loginReturnPath("/conexiones/nueva", "?necesidad=WEBSITE"), "/conexiones/nueva?necesidad=WEBSITE");
  assert.equal(loginReturnPath("/videollamada-inicial", "?t=1"), "/videollamada-inicial?t=1");
  assert.equal(loginReturnPath("/dashboard", "?x=1"), "/dashboard");
});

test("profile request buttons only offer live, non-regulated needs of the category", async () => {
  const { needsForProfessionalCategory, newRequestHref } = await import("../lib/opportunities/need-param.ts");
  assert.deepEqual(needsForProfessionalCategory("BUSINESS_MARKETING", needs).map((n) => n.id), ["BRANDING", "WEBSITE"]);
  assert.deepEqual(needsForProfessionalCategory("BUSINESS_OPERATIONS", needs).map((n) => n.id), ["CRM_SETUP"]);
  assert.deepEqual(needsForProfessionalCategory("NOTARY", needs), []);
  assert.deepEqual(needsForProfessionalCategory(null, needs), []);
  const href = newRequestHref("WEBSITE");
  assert.ok(href.startsWith("/conexiones/nueva?necesidad=WEBSITE&"));
  assert.equal(parseNeedParam(new URL(href, "https://x.test").searchParams.get("necesidad"), liveIds), "WEBSITE");
  assert.equal(loginReturnPath("/conexiones/nueva", href.slice(href.indexOf("?"))), href);
});

test("directory request buttons only offer live, non-regulated needs", async () => {
  const { publicRequestNeeds, newRequestHref } = await import("../lib/opportunities/need-param.ts");
  const offered = publicRequestNeeds(needs);
  assert.deepEqual(offered.map((n) => n.id), ["BRANDING", "WEBSITE", "CRM_SETUP"]);
  for (const need of offered) {
    assert.equal(need.regulated, false);
    assert.equal(need.liveInDatabase, true);
  }
  assert.equal(
    newRequestHref("WEBSITE", "directory-request"),
    "/conexiones/nueva?necesidad=WEBSITE&utm_source=evolusa&utm_medium=organic&utm_campaign=directory-request",
  );
});
