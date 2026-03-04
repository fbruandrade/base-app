
import { 
  Search, 
  UserRoundSearch
} from "lucide-react";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { getAcronymsStats } from "@/app/(protected)/acronym/_actions/acronym-actions";
import { DraggableDashboard } from "./_components/draggable-dashboard";
import { getDashboardConfig, getUserAcronyms, getDashboardCounts } from "./_actions/dashboard-actions";
import { ResourceWizard } from "./_components/resource-wizard";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams?: { create?: string };
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  
  const stats = await getAcronymsStats();
  const counts = await getDashboardCounts();
  const dashboardConfig = await getDashboardConfig();
  const userAcronyms = await getUserAcronyms();
  
  const isImpersonated =
    !!(session as any)?.session?.impersonatedBy ||
    !!(session as any)?.session?.metadata?.impersonatedBy;
  const firstName = session?.user?.name ? session.user.name.split(' ')[0] : "Usuário";

  return (
    <div className="space-y-8">
      {isImpersonated && (
        <div className="bg-primary/10 border border-primary/20 rounded-lg p-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary font-medium text-sm">
            <UserRoundSearch size={18} />
            Você está visualizando o portal como <strong>{session?.user?.name}</strong>
          </div>
        </div>
      )}
      {/* Banner de Boas-vindas */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/10 p-8">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 h-64 w-64 rounded-full bg-primary/10 blur-[80px]" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 h-64 w-64 rounded-full bg-primary/5 blur-[80px]" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight text-foreground">Bem-vindo, {firstName}</h2>
            <p className="text-muted-foreground max-w-xl">
              Acesse seus recursos, monitore deployments e gerencie integrações em um único lugar.
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-card border border-border text-sm font-medium hover:bg-muted transition-colors text-foreground shadow-sm">
              <Search size={18} />
              <span>Buscar</span>
            </button>
            <ResourceWizard initialOpen={searchParams?.create === "1"} />
          </div>
        </div>
      </section>

      <DraggableDashboard stats={stats} counts={counts} userAcronyms={userAcronyms} initialConfig={dashboardConfig} />
    </div>
  );
}
