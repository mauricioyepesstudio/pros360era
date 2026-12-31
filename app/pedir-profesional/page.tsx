import type { Metadata } from "next";
import SiteHeader from "@/components/layout/SiteHeader";
import Footer from "@/sections/home/Footer";
import PublicRequestForm from "@/components/inquiries/PublicRequestForm";
import { PUBLIC_REQUEST_NEEDS, type PublicRequestNeedId } from "@/lib/public-requests/needs";

export const metadata: Metadata = {
  title: "Pide un profesional para tu negocio | EVOLUSA",
  description:
    "Sitio web, marca o seguimiento de clientes para tu negocio. Dinos qué necesitas y EVOLUSA le pasa tu solicitud a un profesional compatible, sin crear cuenta.",
  robots: { index: true, follow: true },
  alternates: { canonical: "https://www.evolusa.us/pedir-profesional" },
};

/** Landing for links, QR codes and future ads: one short form, no account. */
export default async function PedirProfesionalPage({
  searchParams,
}: {
  searchParams: Promise<{ necesidad?: string | string[]; utm_campaign?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawNeed = (Array.isArray(params.necesidad) ? params.necesidad[0] : params.necesidad)?.trim().toUpperCase();
  const need = PUBLIC_REQUEST_NEEDS.find((item) => item.id === rawNeed)?.id as PublicRequestNeedId | undefined;
  const rawCampaign = Array.isArray(params.utm_campaign) ? params.utm_campaign[0] : params.utm_campaign;
  const campaign = rawCampaign && /^[a-z0-9-]{1,60}$/.test(rawCampaign) ? rawCampaign : "pedir-profesional";

  return (
    <>
      <SiteHeader />
      <main className="min-h-screen bg-white pt-32 text-[var(--brand-navy)] sm:pt-40">
        <section className="mx-auto max-w-[1150px] px-5 pb-20">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-[var(--brand-red)]">EVOLUSA · Para tu negocio</p>
          <h1 className="mt-5 max-w-4xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl">
            Dinos qué necesitas. Nosotros buscamos al profesional.
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-[var(--muted)]">
            Sin crear cuenta. Tu solicitud va a un solo profesional compatible con lo que pides, y solo si lo autorizas.
            EVOLUSA no garantiza disponibilidad ni resultados.
          </p>
          <div className="mt-10">
            <PublicRequestForm defaultNeed={need ?? "WEBSITE"} sourcePath="/pedir-profesional" utmCampaign={campaign} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
