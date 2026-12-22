import test from "node:test";
import assert from "node:assert/strict";
import { getPreparedKit } from "../data/professional/prepared-kits.ts";
import { buildArmRoles, buildSystemOverview, type SystemOverviewInput } from "../lib/professional/system-overview.ts";

function input(overrides: Partial<SystemOverviewInput> = {}): SystemOverviewInput {
  return {
    profile: { slug: "marie-fernandez-efff0e", isApproved: true, isAcceptingClients: true, bookingUrl: null, whatsappUrl: undefined },
    kit: getPreparedKit("marie-fernandez"),
    opportunitiesTotal: 0,
    opportunitiesWaiting: 0,
    weeklyPending: 2,
    plannerAvailable: true,
    instagramActive: false,
    instagramUsername: null,
    businessComplete: false,
    ...overrides,
  };
}

test("system overview shows every piece with honest states", () => {
  const items = buildSystemOverview(input());
  assert.deepEqual(items.map((i) => i.id), ["perfil", "oportunidades", "crm", "planner", "creativos", "agenda", "redes", "whatsapp", "automatizaciones"]);
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));
  assert.equal(byId.perfil.status, "ACTIVO");
  assert.match(byId.perfil.detail, /Perfil aprobado/);
  assert.equal(byId.planner.status, "LISTO");
  assert.equal(byId.creativos.status, "LISTO");
  assert.equal(byId.agenda.status, "POR_ACTIVAR");
  assert.equal(byId.redes.status, "POR_ACTIVAR");
  assert.equal(byId.automatizaciones.status, "ACTIVO");
  assert.match(byId.automatizaciones.detail, /No se envían correos ni mensajes automáticos/);
});

test("WhatsApp never claims an automatic inbox; public contact needs a valid wa.me", () => {
  const without = buildSystemOverview(input()).find((i) => i.id === "whatsapp")!;
  assert.equal(without.status, "POR_ACTIVAR");
  assert.match(without.title, /CITA/);
  assert.match(without.detail, /sin bandeja automática/);

  const withPublic = buildSystemOverview(input({
    profile: { slug: "marie-fernandez-efff0e", isApproved: true, isAcceptingClients: true, bookingUrl: "https://example.com/book", whatsappUrl: "https://wa.me/13055551234" },
  })).find((i) => i.id === "whatsapp")!;
  assert.equal(withPublic.status, "ACTIVO");
  assert.match(withPublic.detail, /Contacto público activo/);
  assert.match(withPublic.detail, /todavía no hay bandeja automática/);

  const invalid = buildSystemOverview(input({
    profile: { slug: "x", isApproved: true, isAcceptingClients: true, bookingUrl: null, whatsappUrl: "https://wa.me.evil.test/13055551234" },
  })).find((i) => i.id === "whatsapp")!;
  assert.equal(invalid.status, "POR_ACTIVAR");
});

test("Laura sees creatives in preparation, not invented pieces", () => {
  const items = buildSystemOverview(input({ kit: getPreparedKit("laura-onemigration"), weeklyPending: 0 }));
  const creativos = items.find((i) => i.id === "creativos")!;
  assert.equal(creativos.status, "EN_PREPARACION");
  assert.match(items.find((i) => i.id === "whatsapp")!.title, /DOCUMENTOS/);
});

test("ARM roles map to real tools without invented metrics", () => {
  const arm = buildArmRoles(input({ instagramActive: true, instagramUsername: "marieferve03" }));
  assert.deepEqual(arm.map((a) => a.role), ["Planner", "Creativo", "Distribución", "Analista"]);
  assert.match(arm[2].detail, /Instagram conectado/);
  assert.ok(!JSON.stringify(arm).match(/\d+%|seguidores|ingresos de \$/));
});
