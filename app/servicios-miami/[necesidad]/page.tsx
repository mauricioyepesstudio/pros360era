import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import Footer from "@/sections/home/Footer";
import { brand } from "@/config/brand";
import { getMiamiNeedLanding, miamiNeedLandings } from "@/data/landings/miami-needs";
import { newRequestHref } from "@/lib/opportunities/need-param";

/**
 * Página de búsqueda local por necesidad. Lleva directo a pedir el servicio
 * (/conexiones/nueva con la necesidad elegida). Solo necesidades vivas y no
 * reguladas; nunca promete asignación, disponibilidad ni resultados.
 */

type NeedLandingProps = { params: Promise<{ necesidad: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return miamiNeedLandings.map((landing) => ({ necesidad: landing.slug }));
}

export async function generateMetadata({ params }: NeedLandingProps): Promise<Metadata> {
  const { necesidad } = await params;
  const landing = getMiamiNeedLanding(necesidad);
  if (!landing) return {};
  const url = `${brand.website}/servicios-miami/${landing.slug}`;
  return {
    title: landing.title,
    description: landing.description,
    robots: { index: true, follow: true },
    alternates: { canonical: url },
    openGraph: { title: landing.title, description: landing.description, url, siteName: "EVOLUSA", type: "website" },
  };
}

export default async function MiamiNeedLandingPage({ params }: NeedLandingProps) {
  const { necesidad } = await params;
  const landing = getMiamiNeedLanding(necesidad);
  if (!landing) notFound();

  const requestHref = newRequestHref(landing.needId, `miami-${landing.slug}`);
  const others = miamiNeedLandings.filter((item) => item.slug !== landing.slug);

  return (
    <>
      <SiteHeader />
      <main className="min-h-screen bg-white pt-32 text-[var(--brand-navy)] sm:pt-40">
        <section className="mx-auto max-w-[1150px] px-5 pb-14" aria-labelledby="need-title">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-[var(--brand-red)]">EVOLUSA · Miami y South Florida</p>
          <h1 id="need-title" className="mt-5 max-w-4xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl">
            {landing.h1}
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-[var(--muted)]">{landing.intro}</p>
          <Link
            href={requestHref}
            className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--brand-red-strong)] px-6 font-bold text-white hover:bg-[#a90016]"
          >
            {landing.cta} <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-[var(--muted)]">
            Antes de compartir tus datos verás a quién van y decides tú. No garantiza asignación ni resultados.
          </p>
        </section>

        <section className="mx-auto max-w-[1150px] border-t border-[var(--border)] px-5 py-14" aria-labelledby="prepare-title">
          <h2 id="prepare-title" className="text-3xl font-bold">Qué conviene tener a mano</h2>
          <ul className="mt-6 max-w-3xl list-disc space-y-3 pl-6 leading-7 text-[var(--muted)]">
            {landing.prepare.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="mx-auto max-w-[1150px] border-t border-[var(--border)] px-5 py-14" aria-labelledby="other-title">
          <h2 id="other-title" className="text-2xl font-bold">¿Buscas otra cosa para tu negocio?</h2>
          <div className="mt-6 flex flex-wrap gap-3">
            {others.map((item) => (
              <Link
                key={item.slug}
                href={`/servicios-miami/${item.slug}`}
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[var(--brand-navy)] px-6 font-bold text-[var(--brand-navy)] hover:bg-[var(--surface-subtle)]"
              >
                {item.cta} <ArrowRight size={18} aria-hidden="true" />
              </Link>
            ))}
            <Link
              href="/profesionales"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[var(--brand-navy)] px-6 font-bold text-[var(--brand-navy)] hover:bg-[var(--surface-subtle)]"
            >
              Ver directorio completo <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
