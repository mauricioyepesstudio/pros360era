import type { MetadataRoute } from "next";
import { brand } from "@/config/brand";
import { miamiNeedLandings } from "@/data/landings/miami-needs";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = brand.website;

  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/profesionales/planes`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/profesionales`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/servicios-miami`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/growth-engine`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/aplicar-profesional`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/para-profesionales`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/guias/abrir-negocio-florida`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/guias/aparecer-en-google`, changeFrequency: "monthly", priority: 0.7 },
    ...miamiNeedLandings.map((landing) => ({
      url: `${base}/servicios-miami/${landing.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
