@AGENTS.md

# EVOLUSA (repo `pros360era`) — segundo cerebro

> **Foco actual: reclutar profesionales y crecer miembros.** Antes de trabajar: lee `ESTADO.md` (qué sigue) y, para decisiones, marca y negocio, `docs/cerebro/`. Ante contradicción manda `git log` y el código; luego `docs/CURRENT-STATE.md`.

## Qué es
Plataforma "Spanish-first" de progreso para hispanohablantes en EE. UU.: un **Journey de 6 etapas + Roadmap** personalizado que lleva a la persona a su "próximo paso" y la conecta con recursos, servicios permitidos o **profesionales verificados**. No es un directorio genérico de "multiservicios" (ver `docs/EVOLUSA-POSITIONING.md`). Lema: "Tu próximo paso."

## Para quién
- **Miembros**: recién llegados, emprendedores, dueños de negocio, jefes de familia (español primero, inglés soportado).
- **Profesionales**: verificados, reciben oportunidades cualificadas (hoy `BUSINESS_MARKETING`, `BUSINESS_OPERATIONS`, `NOTARY`; solo Florida).
- **Operador/Admin**: Mauricio (owner). Entidad que opera y cobra: Real Group Entertainment LLC (decisión del owner 1-dic-2026; ver `docs/cerebro/negocio.md`).

## Stack
Next.js 16.3 (App Router, **no es el Next que conoces**: lee `node_modules/next/dist/docs/`), React 19, TypeScript, Tailwind 4, Radix, framer-motion, react-hook-form + zod. Supabase (Auth + Postgres + RLS, migraciones en `supabase/migrations/`), Stripe (prueba de 60 días y luego planes; la tarifa de $25 por conexión se retiró el 2-dic-2026), `@anthropic-ai/sdk` (asistente EvolUSAia). Despliegue Vercel (proyecto `evolusa`). Puerto dev **3002**. CI (`.github/workflows/ci.yml`): lint, `tsc --noEmit`, test, build con Node 24.

Comandos: `npm run dev | lint | test | build`, `npx tsc --noEmit`.

## Reglas (obligatorias)
1. **Fuente de verdad de claims**: `data/compliance/claims.ts` (+ `regulatory-policy.ts`). Todo copy, testimonio, cifra o servicio pasa por `compliance-reviewer` antes de publicarse. EVOLUSA no es bufete, agencia de inmigración, CPA, aseguradora ni entidad financiera; nunca promete resultados.
2. **Categorías reguladas** (LEGAL, IMMIGRATION, TAX, INSURANCE, NOTARY, BOOKKEEPING, BUSINESS_FORMATION): por defecto deshabilitadas/referral; activarlas o cobrar por lead/cita en ellas requiere visto bueno explícito del owner.
3. **"La confianza no se vende"**: ningún pago altera ranking, elegibilidad ni `identity_verified`. "Perfil aprobado" ≠ "identidad verificada".
4. **Jerarquía de fuentes visible al usuario**: `OFFICIAL` > `EVOLUSA_GUIDE` > `PROFESSIONAL`.
5. **Supabase**: RLS en toda tabla de usuario; `REVOKE ... FROM PUBLIC` no quita grants directos a `anon`/`authenticated` (bug real ya ocurrido 2 veces; revisa grants). Skills: `postgres-rls`, `supabase-auth`.
6. **Git**: skill `git-safe-workflow`. Nada de push forzado, `reset --hard`, ni merge a `main` sin aprobación en el chat.
7. Cambios de producto/IA/rutas → `evolusa-product-architect` y skill `evolusa-product`.
8. Español primero en toda copia de cara al usuario; tokens de marca solo desde `app/globals.css` (`docs/EVOLUSA-BRAND-BOOK.md`).

## No se toca (sin orden explícita del owner)
- `.env*`, credenciales Supabase/Vercel/Stripe, remotes de git. Claves (`sk_live_…`) nunca en el chat: el owner las pega directo en Vercel.
- El paso de Stripe **Sandbox → Live** y cualquier webhook live: la entidad ya está decidida (Real Group Entertainment LLC, 1-dic-2026); las llaves live y el webhook live los configura solo el dueño en Stripe y Vercel.
- **Growth Automation / reparto 70/30 / demos Laura-1MIGRATION**: regla provisional, solo categorías NO reguladas hasta que el dueño lo confirme con un asesor.
- Migraciones: estado vivo verificado en `ESTADO.md` (solo hasta ~0009 + profile_media; lo demás sin aplicar). No aplicar a Supabase vivo sin `security-reviewer` + OK del owner. Ojo a la numeración duplicada (0015 y 0017 tienen dos archivos cada una).
- Activar categorías reguladas, modelos de fee en ellas, o claims `REQUIRES_VERIFICATION`.
- `public/brand/*` (rasters temporales; se reemplazan 1:1 por vectores reales, no re-trazar).
- Otros repos (BELONG, mauricio-portfolio, etc.).

## Equipo (subagentes en `.claude/agents/`)
Producto/ingeniería: `orchestrator` (primero en tareas ambiguas), `evolusa-product-architect`, `frontend-engineer`, `supabase-architect`, `security-reviewer`, `qa-engineer`, `ui-ux-designer`.
Cumplimiento/negocio: `compliance-reviewer` (última revisión), `legal-risk-reviewer`, `revenue-analyst` (precios, modelo de negocio y salud de ingresos; solo lectura, nunca toca Stripe), `finanzas-unitarias`.
Marketing (nunca tocan código de app ni `claims.ts`): `growth-marketing-strategist` (estrategia y campañas), `social-content-lead` (contenido de redes), `taste` (marca y gusto visual, última puerta tras compliance).
Unificados el 3-nov-2026: `marketing-strategist` → `growth-marketing-strategist`, `social-media-manager` → `social-content-lead`, `brand-taste-lead` → `taste`, `finance-analyst` → `revenue-analyst`.
Investigación: `research-analyst` (solo lectura, fuentes con fecha).
Agencia por departamentos y tareas recurrentes: `docs/cerebro/agencia.md`.
Ventas y datos (24-oct): `respuesta-solicitudes` (cada solicitud de profesional con respuesta en borrador antes de 48 h) y `analitica-web` (visitas y conversión de la página; activar Web Analytics en Vercel lo hace el owner).
Cerebro de EVOLUSA: `ingeniero-cerebro` (toda IA por `lib/cerebro`, solo borradores, cada automatización actualiza Jarvis; viene del consejo central), `migration-steward` (numeración/estado de migraciones), `estado-keeper` (mantiene ESTADO.md vs git log), `growth-automation-guard` (revisa el módulo Growth Automation/CRM contra las reglas de cumplimiento).

Todo claim, testimonio o estadística de marketing → `compliance-reviewer` antes de salir.

## Skills del repo
`evolusa-compliance`, `evolusa-product`, `git-safe-workflow`, `postgres-rls`, `supabase-auth` (en `.claude/skills/`).

## Equipos de skills (15-oct-2026)
Marketing, redes, diseño, documentos, finanzas y legal como plugins fijados a un commit: ver `.claude/equipos/LEEME.md`. Los genera el cerebro central (`AI-Projects-Control-Plane/equipos-skills`); no editar a mano. Los skills legales son de revisión interna: EVOLUSA nunca da orientación legal, migratoria, de impuestos ni notarial, y todo lo que salga de marketing/redes pasa por `compliance-reviewer`.

## Capacidades (conectores, skills, agentes)
Justificadas por código/docs:
| Capacidad | Por qué |
|---|---|
| **GitHub** (MCP) | repo `mauricioyepesstudio/pros360era`, PRs y CI |
| **Supabase** | proyecto vivo `ovialqdazxkekvqqgdiu`; migraciones, advisors, logs |
| **Vercel** | proyecto `evolusa`, dominio evolusa.vercel.app; deploys/logs |
| **Stripe vía Windsor.ai** (solo lectura) | analítica de ingresos; handoff 2026-09-04 |
| **Slack** (workspace MYLabs.inc) | configurado en el handoff 2026-09-04 |
| Skills `evolusa-*`, `postgres-rls`, `supabase-auth`, `git-safe-workflow` | existen en el repo |
| Agentes arriba | existen en `.claude/agents/` |

Propuesta (dudoso, confirmar con el owner):
- **Meta Ads / Windsor.ai (Facebook/Instagram)**: el módulo Growth Automation publica en Instagram/TikTok/YouTube; útil para métricas orgánicas, pero no hay evidencia de campañas pagas.
- **Make**, **HubSpot**: hay CRM propio (`app/api/crm`, migraciones 0017–0019); solo si se quiere automatizar/sincronizar fuera de Supabase.
- **Firecrawl**: investigación de normativa oficial (fuentes `OFFICIAL`) y guías (`app/guias`).
- **Higgsfield / Kling / HyperFrames / Descript**: video para redes (`docs/marketing/`); no hay código que los use.
- **Ruflo (claude-flow) MCP**: mencionado en el handoff, solo en la máquina de oficina.
- Probablemente **no aplican**: Indeed, HypeAuditor, Ad_Superpowers (sin base en docs).
