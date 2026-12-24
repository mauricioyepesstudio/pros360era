import test from "node:test";
import assert from "node:assert/strict";
import { needs } from "../data/needs/catalog.ts";
import { getMiamiNeedLanding, miamiNeedLandings } from "../data/landings/miami-needs.ts";
import { newRequestHref, parseNeedParam, publicRequestNeeds } from "../lib/opportunities/need-param.ts";

const liveIds = needs.filter((n) => n.liveInDatabase).map((n) => n.id);

test("every Miami landing points to a live, non-regulated need", () => {
  const allowed = publicRequestNeeds(needs).map((n) => n.id);
  for (const landing of miamiNeedLandings) {
    assert.ok(allowed.includes(landing.needId), `${landing.slug} -> ${landing.needId} must be live and non-regulated`);
    const href = newRequestHref(landing.needId, `miami-${landing.slug}`);
    const query = new URL(href, "https://www.evolusa.us").searchParams;
    assert.equal(parseNeedParam(query.get("necesidad"), liveIds), landing.needId);
    assert.equal(query.get("utm_campaign"), `miami-${landing.slug}`);
  }
});

test("each live, non-regulated need has exactly one landing and slugs are unique", () => {
  const ids = miamiNeedLandings.map((l) => l.needId).sort();
  assert.deepEqual(ids, publicRequestNeeds(needs).map((n) => n.id).sort());
  const slugs = miamiNeedLandings.map((l) => l.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const slug of slugs) assert.match(slug, /^[a-z0-9-]+$/);
});

test("landing copy has no prices, figures, promises or regulated services", () => {
  const banned = /\$|\d|garantiz(?!a asignación)|asegura|notar|impuest|taxes|migra|legal|abogad|seguro de/i;
  for (const landing of miamiNeedLandings) {
    const copy = [landing.title, landing.description, landing.h1, landing.intro, landing.cta, ...landing.prepare].join(" ");
    assert.doesNotMatch(copy, banned, landing.slug);
    assert.ok(landing.description.length <= 200, `${landing.slug} description too long for search snippets`);
  }
});

test("unknown slugs have no landing", () => {
  assert.equal(getMiamiNeedLanding("notaria"), undefined);
  assert.equal(getMiamiNeedLanding(""), undefined);
  assert.equal(getMiamiNeedLanding("sitio-web")?.needId, "WEBSITE");
});
