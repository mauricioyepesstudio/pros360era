# Negocio

Fuentes: `docs/EVOLUSA-PLATFORM-BLUEPRINT.md`, `EVOLUSA-PROFESSIONAL-NETWORK.md`, `EVOLUSA-LAUNCH-*.md`, `GROWTH-AUTOMATION.md`, `.claude/handoff-2026-09-04.md`.

## Modelo
- **Lado demanda**: miembros gratis (Journey, Roadmap, asistente, Plan de Crédito, guías).
- **Lado oferta**: profesionales verificados reciben oportunidades cualificadas con consentimiento del miembro.
- **Ingreso actual**: ninguno real. **Modelo de cobro (decisión del dueño 2026-12-02)**: el profesional se registra, prueba TODOS los servicios digitales (web, IA dedicada, propuestas gráficas, automatizaciones, CRM, planner) durante **60 días** y después escoge un plan (`lib/professional-plans.ts`; propuesta Starter $29, Professional $79, Business $149, pendiente de confirmar). La **tarifa de $25 por conexión queda retirada** (`CONNECTION_FEE_ENABLED=false`). Exentos que nunca pagan: Miguel, Laura, Mauricio y Marie (`billing_exempt`). **Entidad que cobra: Real Group Entertainment LLC** (decisión 2026-12-01). El cobro de planes sigue apagado (`PROFESSIONAL_BILLING_ENABLED=false`) hasta que el dueño confirme precios y configure llaves live y webhook en Stripe/Vercel.
- **Foco actual**: reclutar profesionales y crecer miembros.
- **Diseñado, no construido**: suscripción plana, cita, colocación patrocinada para `SERVICE_BUSINESS`; para `REGULATED` solo suscripción/herramientas (sin fee por lead/cita por riesgo de fee-splitting).
- **Growth Automation** (lanzado 2026-09-28, fase 1–3): servicio para profesionales (publicación, respuestas IA, WhatsApp, analítica) con reparto declarado 70% profesional / 30% plataforma. **Sin revisar de cumplimiento; limitado provisionalmente a categorías NO reguladas.**
- **CRM** multicanal propio (migraciones 0017–0019).

## Operación
- Owner: Mauricio; entidad operativa: "Real Group Entertainment LLC" (`config/brand.ts` legalName; **entidad que cobra: Real Group Entertainment LLC, decidido 2026-12-01**).
- Cuenta Stripe: "Auto Flow Systems" (activada). Supabase `ovialqdazxkekvqqgdiu`; Vercel `evolusa`.
- Primeros profesionales: Daniela Torres (demo aprobada, sin verificar), Mauricio, Marie Fernández (notaria, pendiente de registro). Piloto con Laura / 1MIGRATION.
- Métricas objetivo: `docs/EVOLUSA-LAUNCH-METRICS.md` (p. ej. 250 perfiles completos/semana; sin datos reales aún).

## Pendiente de completar
- Ingresos reales, nº de conexiones, conversión.
- Precio/planes para profesionales.
- Estructura fiscal de los cobros (lo define el dueño con su contador).
- Costos (Supabase, Vercel, Anthropic API, Stripe fees).
- Plan de adquisición de profesionales (hay borradores en `docs/marketing/`).
