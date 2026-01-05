
import { 
  Search, 
  Plus, 
  BrainCircuit, 
  UserRoundSearch
} from "lucide-react";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { getAcronymsStats } from "@/app/(protected)/acronym/_actions/acronym-actions";
import { DraggableDashboard } from "./_components/draggable-dashboard";
import { getDashboardConfig, getUserAcronyms } from "./_actions/dashboard-actions";

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  
  const stats = await getAcronymsStats();
  const dashboardConfig = await getDashboardConfig();
  const userAcronyms = await getUserAcronyms();
  
  // @ts-ignore
  const isImpersonated = !!session?.session?.impersonatedBy || !!session?.session?.metadata?.impersonatedBy;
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
            <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-sm font-medium hover:bg-primary/90 transition-colors text-primary-foreground shadow-sm">
              <Plus size={18} />
              <span>Novo Recurso</span>
            </button>
          </div>
        </div>
      </section>

      <DraggableDashboard stats={stats} userAcronyms={userAcronyms} initialConfig={dashboardConfig} />

      {/* Laboratório de IA */}
      <section className="rounded-xl border border-border bg-card overflow-hidden p-6 flex flex-col md:flex-row items-center gap-8 shadow-sm">
        <div className="w-full md:w-1/3 aspect-video rounded-lg bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center border border-border">
           {/* Placeholder para a imagem da rede neural */}
           <div className="relative">
              <div className="absolute inset-0 bg-primary/20 blur-[40px]" />
              <BrainCircuit className="relative z-10 text-primary" size={64} />
           </div>
        </div>
        
        <div className="flex-1 space-y-4">
          <div className="flex items-center gap-3">
             <div className="p-2 rounded bg-primary/10 text-primary">
                <BrainCircuit size={20} />
             </div>
             <h3 className="text-xl font-semibold text-foreground">Laboratório de IA & Modelos</h3>
          </div>
          <p className="text-muted-foreground text-sm leading-relaxed max-w-2xl">
            Acesse modelos de linguagem pré-treinados, inicie novos treinamentos e integre inteligência artificial aos seus produtos financeiros com segurança e conformidade.
          </p>
          <div className="flex items-center gap-6 pt-2">
            <button className="px-4 py-2 rounded-lg bg-card border border-border text-sm font-medium hover:bg-muted transition-colors text-foreground shadow-sm">
              Catálogo de Modelos
            </button>
            <button className="text-sm text-primary hover:underline font-medium">
              Ver Documentação
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
