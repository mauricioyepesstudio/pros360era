import type { Metadata } from "next";
import SiteHeader from "@/components/layout/SiteHeader";
import Footer from "@/sections/home/Footer";
import Section from "@/components/ui/Section";
import Heading from "@/components/ui/Heading";
import Card from "@/components/ui/Card";
import ButtonLink from "@/components/ui/ButtonLink";
import ProfessionalsDirectory from "@/components/professionals/ProfessionalsDirectory";
import { getPublicProfessionals } from "@/lib/professional/public-profile";
import { brand } from "@/config/brand";
import { needs } from "@/data/needs/catalog";
import { newRequestHref, publicRequestNeeds } from "@/lib/opportunities/need-param";

export const metadata: Metadata = {
  title: `Profesionales | ${brand.displayName}`,
  description: `Conoce a los profesionales aprobados de la red ${brand.displayName}.`,
};

/**
 * Public directory of approved professionals — the missing inbound link to
 * /profesionales/[slug] (previously reachable only by typing the exact URL,
 * per the launch-readiness audit's orphan-route finding). Reads the same
 * professional_profiles_public view as the profile page itself; no schema
 * change, no new query surface. Filtering by profession/stage lives in
 * ProfessionalsDirectory (client component) since the full list is already
 * small and fetched once — no server round-trip needed per filter change.
 */
export default async function ProfessionalesPage() {
  const professionals = await getPublicProfessionals();
  const requestNeeds = publicRequestNeeds(needs);

  return (
    <>
      <SiteHeader />
      <main className="bg-[var(--background)] text-[var(--foreground)]">
        <Section className="pt-32 sm:pt-40" labelledBy="professionals-directory-title">
          <Heading id="professionals-directory-title" eyebrow="Conecta con Profesionales">
            Profesionales de EVOLUSA
          </Heading>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-[var(--muted)]">
            Profesionales aprobados por EVOLUSA, listos para ayudarte según tu etapa. La verificación de identidad, cuando existe,
            se indica explícitamente en cada perfil.
          </p>

          <div className="mt-6 flex flex-wrap gap-3"><ButtonLink href="/servicios-miami">Servicios en Miami</ButtonLink><ButtonLink href="/profesionales/planes">Servicios para tu negocio</ButtonLink></div>
          {professionals.length === 0 ? (
            <Card className="mt-10 max-w-xl">
              <p className="text-lg font-semibold text-[var(--brand-navy)]">Estamos sumando profesionales aprobados.</p>
              <p className="mt-2 text-[var(--muted)]">Cuéntanos qué necesitas.</p>
              <ButtonLink href="/onboarding" className="mt-5">
                Continuar
              </ButtonLink>
            </Card>
          ) : (
            <div className="mt-10">
              <ProfessionalsDirectory professionals={professionals} />
            </div>
          )}

          {requestNeeds.length > 0 ? (
            <section className="mt-16" aria-labelledby="directory-request-title">
              <h2 id="directory-request-title" className="text-2xl font-bold text-[var(--brand-navy)]">
                ¿Tienes un negocio y no sabes a quién elegir?
              </h2>
              <p className="mt-4 max-w-2xl leading-7 text-[var(--muted)]">
                Registra lo que necesitas en EVOLUSA y buscamos una opción compatible con tu ciudad y tu idioma.
                Antes de compartir tus datos verás a quién van y decides tú. No garantiza asignación ni resultados.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {requestNeeds.map((need) => (
                  <ButtonLink key={need.id} href={newRequestHref(need.id, "directory-request")}>
                    {need.labelEs}
                  </ButtonLink>
                ))}
              </div>
            </section>
          ) : null}
        </Section>
      </main>
      <Footer />
    </>
  );
}
