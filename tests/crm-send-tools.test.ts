import test from "node:test";
import assert from "node:assert/strict";
import { estimateMessage, parseAmount, reviewLink, whatsappUrl } from "../lib/crm/send-tools.ts";

test("presupuesto suma en centavos y exige concepto y monto", () => {
  const message = estimateMessage("Ana Pérez", [{ concept: "Diseño", amount: "$1,200.10" }, { concept: "Impresión", amount: "0.20" }]);
  assert.match(message ?? "", /Hola Ana,/);
  assert.match(message ?? "", /Total: \$1,200\.30/);
  assert.equal(estimateMessage(null, [{ concept: "Diseño", amount: "" }]), null);
  assert.equal(estimateMessage(null, [{ concept: "", amount: "" }]), null);
});

test("montos y enlaces inválidos se rechazan", () => {
  for (const value of ["-1", "0", "1e5", "abc"]) assert.equal(parseAmount(value), null);
  assert.equal(reviewLink("http://g.page/r/x/review"), null);
  assert.equal(reviewLink("https://example.com/review"), null);
  assert.ok(reviewLink("https://g.page/r/x/review"));
});

test("WhatsApp usa el número de EE. UU. con código de país", () => {
  assert.match(whatsappUrl("(305) 555-1234", "hola"), /^https:\/\/wa\.me\/13055551234\?text=hola$/);
  assert.match(whatsappUrl(null, "hola"), /^https:\/\/wa\.me\/\?text=hola$/);
});

test("la coma decimal no multiplica el monto por cien", () => {
  for (const [value, expected] of [["49,25", 49.25], ["150.50", 150.5], ["1,200", 1200], ["1,200.10", 1200.1], ["1.200,10", 1200.1], ["1.500", 1500], ["$ 75", 75]] as const) {
    assert.equal(parseAmount(value), expected, value);
  }
  for (const value of ["1,2,3", "12,3456", "1.2.3"]) assert.equal(parseAmount(value), null, value);
});
