import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("P0 confianza: perfil aprobado visible, foto con fallback y footer legal", () => {
  const badge = read("components/professional/VerifiedBadge.tsx");
  assert.match(badge, /Perfil aprobado/);
  assert.doesNotMatch(badge, /Identidad verificada|certificado/);
  const photo = read("components/professional/ProfessionalPhoto.tsx");
  assert.match(photo, /onError/);
  assert.match(photo, /naturalWidth/);
  const footer = read("sections/home/Footer.tsx");
  assert.match(footer, /brand\.legalNote/);
  assert.doesNotMatch(footer, /Nombre legal por confirmar/);
  assert.match(read("config/brand.ts"), /Real Group Entertainment LLC/);
});

test("P0 planes: cotización sin precios fijos publicados y sin cobro a actuales", () => {
  const page = read("app/profesionales/planes/page.tsx");
  assert.doesNotMatch(page, /monthlyUsd\}.*USD\/mes|\$29|\$79|\$149/);
  assert.match(page, /Por cotización/);
  assert.match(page, /Pedir cotización/);
  assert.match(page, /ya forman parte de EVOLUSA no se cobran por ahora/);
});

test("P0 solicitud: persiste y notifica sin PII por webhook configurado", () => {
  const notification = read("lib/inquiries/notification.ts");
  assert.match(notification, /EVOLUSA_INQUIRY_NOTIFICATION_WEBHOOK_URL/);
  assert.doesNotMatch(notification, /summary:|email:|phone:|name:/);
  const action = read("app/(account)/conexiones/solicitar/actions.ts");
  assert.match(action, /notifyProfessionalOfInquiry/);
  assert.match(action, /submit_professional_inquiry/);
});

test("P0 bandeja: estados nuevo, contactado, cita y cerrado", () => {
  const followup = read("lib/crm/followup.ts");
  for (const label of ["Nuevo", "Contactado", "Cita agendada", "Cerrado"]) {
    assert.match(followup, new RegExp(label));
  }
  const leads = read("app/(account)/crm/leads/page.tsx");
  assert.match(leads, /Resumen de la bandeja/);
});
