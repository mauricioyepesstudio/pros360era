-- Prueba de 60 días automática para cada profesional nuevo (decisión del
-- dueño, 2-dic-2026). Al crear un professional_profile se crea su fila en
-- professional_subscriptions con los valores por defecto de la tabla:
-- plan/status 'pilot' (= prueba), pilot_ends_at = now() + 60 días,
-- billing_exempt = false. No toca filas existentes (las 7 actuales ya tienen
-- la suya y son exentas). No crea cobros: el cobro de planes sigue apagado.
--
-- NO APLICAR a Supabase vivo sin security-reviewer + OK del dueño.

create or replace function public.start_professional_trial()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.professional_subscriptions (professional_profile_id)
  values (new.id)
  on conflict (professional_profile_id) do nothing;
  return new;
end;
$$;

revoke all on function public.start_professional_trial() from public, anon, authenticated;

drop trigger if exists professional_profiles_start_trial on public.professional_profiles;
create trigger professional_profiles_start_trial
after insert on public.professional_profiles
for each row execute function public.start_professional_trial();
