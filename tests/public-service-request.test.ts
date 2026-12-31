import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import {
  hashRequestIp,
  looksLikeBot,
  normalizeWhatsapp,
  publicRequestInput,
  safeCampaign,
  safeSourcePath,
  toRpcArgs,
} from "../lib/public-requests/request.ts";
import { PUBLIC_REQUEST_NEEDS } from "../lib/public-requests/needs.ts";
import { needs } from "../data/needs/catalog.ts";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const validBody = {
  needId: "WEBSITE",
  name: "Ana Prueba",
  whatsapp: "(305) 555-0123",
  email: "",
  city: "Miami",
  summary: "Tengo una panadería",
  consent: true,
  elapsedMs: 9000,
  sourcePath: "/servicios-miami",
  utmCampaign: "miami-request",
};

test("only live, non-regulated needs can be requested without an account", () => {
  for (const item of PUBLIC_REQUEST_NEEDS) {
    const need = needs.find((n) => n.id === item.id);
    assert.ok(need, `${item.id} must exist in the need catalog`);
    assert.equal(need.regulated, false);
    assert.equal(need.liveInDatabase, true);
  }
  assert.equal(publicRequestInput.safeParse({ ...validBody, needId: "NOTARIZE_DOCUMENT" }).success, false);
});

test("input validation: consent required, unknown fields rejected", () => {
  assert.equal(publicRequestInput.safeParse(validBody).success, true);
  assert.equal(publicRequestInput.safeParse({ ...validBody, consent: false }).success, false);
  assert.equal(publicRequestInput.safeParse({ ...validBody, role: "ADMIN" }).success, false);
  assert.equal(publicRequestInput.safeParse({ ...validBody, name: "A" }).success, false);
});

test("WhatsApp is normalized; 10 digits are read as a US number", () => {
  assert.equal(normalizeWhatsapp("(305) 555-0123"), "+13055550123");
  assert.equal(normalizeWhatsapp("+57 300 123 4567"), "+573001234567");
  assert.equal(normalizeWhatsapp("12345"), null);
});

test("bots are caught by the honeypot or by filling too fast", () => {
  assert.equal(looksLikeBot({ website: "", elapsedMs: 9000 }), false);
  assert.equal(looksLikeBot({ website: "spam.example", elapsedMs: 9000 }), true);
  assert.equal(looksLikeBot({ website: undefined, elapsedMs: 500 }), true);
});

test("IP is stored only as a daily sha256 hash; paths and campaigns are sanitized", () => {
  const day = new Date("2026-12-22T12:00:00Z");
  const hash = hashRequestIp("203.0.113.7", "salt", day);
  assert.match(hash, /^[0-9a-f]{64}$/);
  assert.notEqual(hash, hashRequestIp("203.0.113.7", "salt", new Date("2026-12-23T12:00:00Z")));
  assert.equal(safeSourcePath("/servicios-miami"), "/servicios-miami");
  assert.equal(safeSourcePath("https://evil.example"), null);
  assert.equal(safeCampaign("Miami-Request"), "miami-request");
  assert.equal(safeCampaign("x y"), null);
  const args = toRpcArgs(publicRequestInput.parse(validBody), hash);
  assert.equal(args?.p_whatsapp, "+13055550123");
  assert.equal(args?.p_email, null);
});

test("form and pages: no account, single-professional consent, no regulated needs", () => {
  const form = read("components/inquiries/PublicRequestForm.tsx");
  assert.match(form, /\/api\/solicitudes/);
  assert.match(form, /con un solo profesional/);
  assert.doesNotMatch(form, /node:crypto|request\.ts/);
  assert.match(read("app/servicios-miami/page.tsx"), /PublicRequestForm/);
  assert.match(read("app/pedir-profesional/page.tsx"), /PublicRequestForm/);
  const route = read("app/api/solicitudes/route.ts");
  assert.match(route, /submit_public_service_request/);
  assert.doesNotMatch(route, /\.from\(/, "the route must not write tables directly");
});

// Disposable PostgreSQL engine. Synthetic users only; no network or live Supabase.
test("migration: anon/authenticated cannot touch requests; service role assigns to the least-loaded eligible professional", async () => {
  const db = new PGlite();
  const id = (n: number) => `00000000-0000-0000-0000-00000000000${n}`;
  const ip = "a".repeat(64);
  try {
    await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth;
      create table auth.users(id uuid primary key, email text);
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      grant usage on schema auth to anon, authenticated, service_role;
      grant execute on function auth.uid() to anon, authenticated, service_role;
      create table public.profiles(id uuid primary key references auth.users(id), role text not null);
      grant select on public.profiles to authenticated;
      create table public.professional_profiles(id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id),
        display_name text, slug text, category text, is_approved boolean, is_accepting_clients boolean, created_at timestamptz default now());
      create table public.crm_leads(id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id),
        source text not null, source_url text, name text, email text, phone text, whatsapp text, notes text, status text not null default 'new',
        created_at timestamptz default now());
      create unique index crm_leads_owner_email_unique on public.crm_leads(user_id, lower(email)) where email is not null;
      grant usage on schema public to anon, authenticated, service_role;
      alter default privileges in schema public grant all on tables to anon, authenticated;
      alter default privileges in schema public grant execute on functions to anon, authenticated;`);
    const people: [number, string, string][] = [
      [1, "pro1@example.com", "PROFESSIONAL"], [2, "pro2@example.com", "PROFESSIONAL"],
      [3, "test@example.invalid", "PROFESSIONAL"], [4, "notary@example.com", "PROFESSIONAL"], [5, "admin@example.com", "ADMIN"],
    ];
    for (const [n, email, role] of people) {
      await db.query("insert into auth.users values ($1,$2)", [id(n), email]);
      await db.query("insert into public.profiles values ($1,$2)", [id(n), role]);
    }
    await db.exec(`insert into public.professional_profiles(user_id,display_name,slug,category,is_approved,is_accepting_clients,created_at) values
      ('${id(3)}','Test','test-pro','BUSINESS_MARKETING',true,true,'2026-01-01'),
      ('${id(1)}','Pro Uno','pro-uno','BUSINESS_MARKETING',true,true,'2026-02-01'),
      ('${id(2)}','Pro Dos','pro-dos','BUSINESS_MARKETING',true,true,'2026-03-01'),
      ('${id(4)}','Notaria','notaria','NOTARY',true,true,'2026-01-01');`);
    await db.exec(read("supabase/migrations/20261222150000_public_service_requests.sql"));

    const call = (need: string, whatsapp: string, hash = ip, email: string | null = null) =>
      db.query<{ request_id: string; status: string; professional_slug: string | null }>(
        "select * from public.submit_public_service_request($1,'Ana Prueba',$2,$3,'Miami','Quiero una web',true,'/servicios-miami','miami-request',$4)",
        [need, whatsapp, email, hash]);
    const as = async (role: string, uid = "") => { await db.exec("reset role"); await db.query("select set_config('request.jwt.claim.sub', $1, false)", [uid]); await db.exec(`set role ${role}`); };

    for (const role of ["anon", "authenticated"]) {
      await as(role, role === "authenticated" ? id(1) : "");
      await assert.rejects(call("WEBSITE", "+13055550001"), `${role} must not execute the function`);
      await assert.rejects(db.query("insert into public.public_service_requests(need_id,name,whatsapp,city,consent_version,ip_hash,status) values ('WEBSITE','X','+13055550001','Miami','EVOLUSA_PUBLIC_REQUEST_V1',$1,'unassigned')", [ip]));
    }

    await as("service_role");
    const first = await call("WEBSITE", "+13055550001");
    assert.equal(first.rows[0].status, "assigned");
    assert.equal(first.rows[0].professional_slug, "pro-uno", "test profiles are skipped; oldest eligible first");
    const second = await call("BRANDING", "+13055550002", "b".repeat(64));
    assert.equal(second.rows[0].professional_slug, "pro-dos", "next request goes to the least-loaded professional");
    await assert.rejects(call("NOTARIZE_DOCUMENT", "+13055550003"), /INVALID_NEED/);
    const none = await call("CRM_SETUP", "+13055550004", "c".repeat(64));
    assert.equal(none.rows[0].status, "unassigned", "no BUSINESS_OPERATIONS supply: kept, not lost");
    await call("WEBSITE", "+13055550005");
    await call("WEBSITE", "+13055550006");
    await assert.rejects(call("WEBSITE", "+13055550007"), /RATE_LIMITED/, "4th request from the same IP within an hour");
    await assert.rejects(db.query("select * from public.submit_public_service_request('WEBSITE','Ana','+13055550008',null,'Miami',null,false,null,null,$1)", ["d".repeat(64)]), /CONSENT_REQUIRED/);

    await db.exec("reset role");
    const lead = await db.query<{ user_id: string; source: string; status: string; notes: string }>(
      "select l.user_id, l.source, l.status, l.notes from public.crm_leads l join public.public_service_requests r on r.crm_lead_id = l.id where r.id = $1", [first.rows[0].request_id]);
    assert.equal(lead.rows[0].user_id, id(1));
    assert.equal(lead.rows[0].source, "website");
    assert.equal(lead.rows[0].status, "new");
    assert.match(lead.rows[0].notes, /Crear o mejorar mi sitio web/);

    await as("authenticated", id(1));
    assert.equal((await db.query("select * from public.public_service_requests")).rows.length, 0, "a professional cannot list requests");
    await as("authenticated", id(5));
    assert.equal((await db.query("select * from public.public_service_requests")).rows.length, 5, "admin reads the funnel");
    await assert.rejects(db.query("update public.public_service_requests set status = 'assigned'"));
    await assert.rejects(db.query("delete from public.public_service_requests"));
  } finally {
    await db.close();
  }
});
