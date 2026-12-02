-- Retira la tarifa de $25 por conexión (decisión del dueño, 2-dic-2026).
-- El modelo de cobro a profesionales pasa a: prueba completa de 60 días y
-- luego un plan (lib/professional-plans.ts). Marcar una oportunidad como
-- contactada vuelve a ser gratis.
--
-- 0015 revocó mark_opportunity_contacted a `authenticated` para forzar el
-- pago. Aquí se devuelve ese permiso. La función (0008) es SECURITY DEFINER
-- y vuelve a verificar con auth.uid() que quien llama es el profesional
-- asignado, que el estado es ROUTED y que no ha vencido.
--
-- mark_opportunity_contacted_paid queda sin cambios (solo service_role) para
-- no romper la lectura de pagos históricos; ya no se crean cobros nuevos.
--
-- NO APLICAR a Supabase vivo sin security-reviewer + OK del dueño.

revoke all on function public.mark_opportunity_contacted(uuid) from public;
revoke execute on function public.mark_opportunity_contacted(uuid) from anon;
grant execute on function public.mark_opportunity_contacted(uuid) to authenticated;
