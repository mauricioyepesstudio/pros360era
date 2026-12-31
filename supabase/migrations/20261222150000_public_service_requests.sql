-- Pedir un profesional sin crear cuenta (22-dic-2026).
--
-- Un visitante deja nombre, WhatsApp, ciudad y qué necesita. EVOLUSA guarda la
-- solicitud y la asigna sola a UN profesional aprobado que acepta clientes en
-- la categoría de esa necesidad. La solicitud entra como lead nuevo en el CRM
-- de ese profesional (crm_leads, source 'website'), donde ya la puede ver.
--
-- Límites:
-- - Solo necesidades NO reguladas y vivas: BRANDING, WEBSITE, CRM_SETUP.
--   Ninguna categoría regulada (NOTARY, IMMIGRATION_*, etc.) entra por aquí.
-- - anon y authenticated no tienen NINGÚN permiso: ni sobre la tabla ni sobre
--   la función. Solo la ruta del servidor (service_role, tras validar, trampa
--   anti-bots y hash de IP) puede llamar submit_public_service_request.
-- - No envía mensajes a nadie. notification_status queda 'not_configured'.
-- - El pago nunca altera la asignación: se reparte al que menos solicitudes
--   públicas recibió en los últimos 30 días.
-- - Perfiles de prueba (@example.invalid) nunca reciben solicitudes.
--
-- NO APLICAR a Supabase vivo sin security-reviewer + OK del dueño.

begin;

create table public.public_service_requests (
  id uuid primary key default gen_random_uuid(),
  need_id text not null check (need_id in ('BRANDING','WEBSITE','CRM_SETUP')),
  name text not null check (char_length(btrim(name)) between 2 and 120),
  whatsapp text not null check (whatsapp ~ '^\+?[0-9]{10,15}$'),
  email text check (email is null or (char_length(email) between 5 and 254
    and email ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$')),
  city text not null check (char_length(btrim(city)) between 2 and 80),
  summary text check (summary is null or char_length(summary) <= 600),
  consent_version text not null check (consent_version = 'EVOLUSA_PUBLIC_REQUEST_V1'),
  consent_at timestamptz not null default now(),
  source_path text check (source_path is null or source_path ~ '^/[A-Za-z0-9/_-]{0,120}$'),
  utm_campaign text check (utm_campaign is null or utm_campaign ~ '^[a-z0-9-]{1,60}$'),
  ip_hash text not null check (ip_hash ~ '^[0-9a-f]{64}$'),
  status text not null check (status in ('assigned','unassigned')),
  assigned_professional_profile_id uuid references public.professional_profiles(id) on delete set null,
  crm_lead_id uuid references public.crm_leads(id) on delete set null,
  notification_status text not null default 'not_configured'
    check (notification_status in ('not_configured','queued','sent','failed')),
  created_at timestamptz not null default now()
);

create index public_service_requests_ip_created on public.public_service_requests (ip_hash, created_at desc);
create index public_service_requests_whatsapp_created on public.public_service_requests (whatsapp, created_at desc);
create index public_service_requests_assigned_created
  on public.public_service_requests (assigned_professional_profile_id, created_at desc);

alter table public.public_service_requests enable row level security;
-- REVOKE ... FROM PUBLIC no quita grants directos: se revocan uno por uno.
revoke all on public.public_service_requests from public;
revoke all on public.public_service_requests from anon;
revoke all on public.public_service_requests from authenticated;

-- El dueño (ADMIN) puede leer todas para medir el embudo. Nadie escribe directo.
grant select on public.public_service_requests to authenticated;
create policy public_service_requests_admin_select
  on public.public_service_requests for select to authenticated
  using (exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'ADMIN'
  ));

create function public.submit_public_service_request(
  p_need_id text,
  p_name text,
  p_whatsapp text,
  p_email text,
  p_city text,
  p_summary text,
  p_consent boolean,
  p_source_path text,
  p_utm_campaign text,
  p_ip_hash text
) returns table (request_id uuid, status text, professional_name text, professional_slug text)
language plpgsql security definer
set search_path = ''
as $body$
#variable_conflict use_column
declare
  v_need text := upper(btrim(coalesce(p_need_id,'')));
  v_name text := btrim(coalesce(p_name,''));
  v_whatsapp text := pg_catalog.regexp_replace(coalesce(p_whatsapp,''), '[^0-9+]', '', 'g');
  v_email text := nullif(lower(btrim(coalesce(p_email,''))), '');
  v_city text := btrim(coalesce(p_city,''));
  v_summary text := nullif(btrim(coalesce(p_summary,'')), '');
  v_category text;
  v_label text;
  v_profile uuid;
  v_owner uuid;
  v_display text;
  v_slug text;
  v_lead uuid;
  v_request uuid;
  v_status text;
  v_note text;
begin
  if p_consent is distinct from true then
    raise exception 'CONSENT_REQUIRED' using errcode='22023';
  end if;

  v_category := case v_need
    when 'BRANDING' then 'BUSINESS_MARKETING'
    when 'WEBSITE' then 'BUSINESS_MARKETING'
    when 'CRM_SETUP' then 'BUSINESS_OPERATIONS'
  end;
  v_label := case v_need
    when 'BRANDING' then 'Definir mi marca'
    when 'WEBSITE' then 'Crear o mejorar mi sitio web'
    when 'CRM_SETUP' then 'Organizar mi seguimiento de clientes'
  end;
  if v_category is null then
    raise exception 'INVALID_NEED' using errcode='22023';
  end if;

  if p_ip_hash is null or p_ip_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'INVALID_REQUEST' using errcode='22023';
  end if;

  -- Freno anti-abuso: 3 por IP por hora y 3 por WhatsApp por día.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_ip_hash, 7));
  if (select count(*) from public.public_service_requests r
      where r.ip_hash = p_ip_hash and r.created_at > now() - interval '1 hour') >= 3
     or (select count(*) from public.public_service_requests r
      where r.whatsapp = v_whatsapp and r.created_at > now() - interval '1 day') >= 3 then
    raise exception 'RATE_LIMITED' using errcode='22023';
  end if;

  -- Reparto: aprobado, acepta clientes, rol profesional, nunca perfiles de prueba;
  -- primero el que menos solicitudes públicas recibió en 30 días.
  select pp.id, pp.user_id, pp.display_name, pp.slug
    into v_profile, v_owner, v_display, v_slug
    from public.professional_profiles pp
    join public.profiles pr on pr.id = pp.user_id and pr.role in ('PROFESSIONAL','ADMIN')
    join auth.users u on u.id = pp.user_id
    where pp.category = v_category
      and pp.is_approved = true
      and pp.is_accepting_clients = true
      and lower(coalesce(u.email,'')) not like '%@example.invalid'
    order by (
      select count(*) from public.public_service_requests r
      where r.assigned_professional_profile_id = pp.id
        and r.created_at > now() - interval '30 days'
    ), pp.created_at
    limit 1;

  v_status := case when v_profile is null then 'unassigned' else 'assigned' end;

  if v_profile is not null then
    v_note := pg_catalog.left(
      'Solicitud EVOLUSA sin cuenta: ' || v_label || ' · Ciudad: ' || v_city
      || coalesce(' · Detalle: ' || v_summary, ''), 2000);

    if v_email is not null then
      select l.id into v_lead from public.crm_leads l
        where l.user_id = v_owner and lower(l.email) = v_email limit 1;
    end if;

    if v_lead is null then
      insert into public.crm_leads (user_id, source, source_url, name, email, whatsapp, notes, status)
      values (v_owner, 'website',
              'https://www.evolusa.us' || coalesce(p_source_path, '/'),
              v_name, v_email, v_whatsapp, v_note, 'new')
      returning id into v_lead;
    else
      update public.crm_leads l
        set notes = pg_catalog.left(coalesce(l.notes || E'\n', '') || v_note, 2000),
            whatsapp = coalesce(l.whatsapp, v_whatsapp)
        where l.id = v_lead;
    end if;
  end if;

  insert into public.public_service_requests (
    need_id, name, whatsapp, email, city, summary, consent_version,
    source_path, utm_campaign, ip_hash, status,
    assigned_professional_profile_id, crm_lead_id
  ) values (
    v_need, v_name, v_whatsapp, v_email, v_city, v_summary, 'EVOLUSA_PUBLIC_REQUEST_V1',
    p_source_path, p_utm_campaign, p_ip_hash, v_status, v_profile, v_lead
  ) returning id into v_request;

  return query select v_request, v_status, v_display, v_slug;
end;
$body$;

revoke all on function public.submit_public_service_request(text,text,text,text,text,text,boolean,text,text,text) from public;
revoke all on function public.submit_public_service_request(text,text,text,text,text,text,boolean,text,text,text) from anon;
revoke all on function public.submit_public_service_request(text,text,text,text,text,text,boolean,text,text,text) from authenticated;
grant execute on function public.submit_public_service_request(text,text,text,text,text,text,boolean,text,text,text) to service_role;

commit;
