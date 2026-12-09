import test from "node:test";import assert from "node:assert/strict";
import {ARM_NAME,ARM_AGENTS,ARM_PHASE_ZERO,PLANNER_WEEKLY_IDEAS,PLANNER_NOTE,FOUNDER_OFFER_USD,ONBOARDING_SESSION_USD,OFFER_COPY,OFFER_PUBLIC_COPY,founderOfferQuoteUrl}from "../lib/professional-offer.ts";
test("ARM is one media-relations agency per professional with four dedicated agents",()=>{
 assert.equal(ARM_NAME,"Agencia de Relaciones con Medios");
 assert.deepEqual(ARM_AGENTS.map(a=>a.id),["planner","creativo","distribucion","analista"]);
 for(const agent of ARM_AGENTS){assert.ok(agent.name.length>0);assert.ok(agent.role.length>20);}
 assert.ok(ARM_PHASE_ZERO.startsWith("Fase 0"));assert.ok(ARM_PHASE_ZERO.includes("archivo de marca"));
});
test("planner suggests ten ideas a week and never publishes on its own",()=>{
 assert.equal(PLANNER_WEEKLY_IDEAS,10);
 assert.ok(PLANNER_NOTE.includes("10 ideas"));assert.ok(PLANNER_NOTE.includes("solo un planificador"));assert.ok(PLANNER_NOTE.includes("sin tu revisión"));
});
test("offer states quotation pricing, founder offer and optional onboarding",()=>{
 assert.equal(FOUNDER_OFFER_USD,840);assert.equal(ONBOARDING_SESSION_USD,100);
 assert.ok(OFFER_COPY.quotation.includes("por cotización"));assert.ok(OFFER_COPY.quotation.includes("No hay precio fijo publicado"));
 assert.ok(OFFER_COPY.founderOffer.includes("$840"));assert.ok(OFFER_COPY.onboardingSession.includes("$100"));
 assert.ok(OFFER_COPY.pilot.includes("60 días"));assert.ok(OFFER_COPY.pilot.includes("tope"));assert.ok(OFFER_COPY.pilot.includes("sin tarjeta"));
});
test("public offer copy never says verified and never shows outdated prices",()=>{
 const joined=OFFER_PUBLIC_COPY.join(" ");
 assert.match(OFFER_COPY.approval,/perfil aprobado/i);
 assert.match(joined,/perfil aprobado/i);
 assert.ok(!/verificad/i.test(joined));
 for(const outdated of ["$29","$79","$149","$25"])assert.ok(!joined.includes(outdated),outdated);
});
test("founder offer link preserves the request without sending a message",()=>{
 const u=new URL(founderOfferQuoteUrl("https://wa.me/17866041733"));assert.equal(u.origin,"https://wa.me");
 assert.ok(u.searchParams.get("text")?.includes("840"));assert.ok(u.searchParams.get("text")?.includes("fundador"));
 assert.throws(()=>founderOfferQuoteUrl("http://evil.test"));
});
