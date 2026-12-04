import PageHeader from "@/components/account/PageHeader";
import NewOpportunityFlow from "@/components/opportunities/NewOpportunityFlow";
import { liveNeeds } from "@/data/needs/catalog";
import { requireMemberArea } from "@/lib/account/role-gate";
import { NEED_QUERY_PARAM, parseNeedParam } from "@/lib/opportunities/need-param";

type NuevaConexionProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function NuevaConexionPage({ searchParams }: NuevaConexionProps) {
  await requireMemberArea();
  const params = await searchParams;
  const initialNeedId = parseNeedParam(params[NEED_QUERY_PARAM], liveNeeds.map((need) => need.id));
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Nueva conexión"
        title="Cuéntanos qué necesitas"
        description="Buscamos una opción compatible según tu categoría, tu estado y tu idioma preferido."
      />
      <NewOpportunityFlow needs={liveNeeds} initialNeedId={initialNeedId} />
    </div>
  );
}
