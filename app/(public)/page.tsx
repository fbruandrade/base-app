import { Button } from "@/components/ui/button";
import { 
  ShieldCheck, 
  Code2, 
  Layers, 
  Zap, 
  ChevronRight
} from "lucide-react";
import Link from "next/link";
import { HeroActions, CtaAction } from "@/components/home-actions";

export default function LandingPage() {
  return (
    <div className="flex flex-col gap-20 pb-20">
      {/* Hero Section */}
      <section className="relative pt-20 md:pt-32 overflow-hidden">
        <div className="w-full px-4 md:px-8 relative z-10">
          <div className="flex flex-col items-center text-center max-w-4xl mx-auto gap-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#B89C4A]/30 bg-[#B89C4A]/10 px-4 py-1.5 text-sm font-medium text-[#B89C4A]">
              <Zap size={14} className="fill-current" />
              <span>Novo: Catálogo de APIs v2.0 disponível</span>
            </div>
            
            <h1 className="text-4xl md:text-7xl font-extrabold tracking-tight">
              Acelere o desenvolvimento com o{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-[#B89C4A]">
                Safra IDP
              </span>
            </h1>
            
            <p className="text-xl text-muted-foreground max-w-2xl">
              Uma plataforma unificada para gerenciar APIs, infraestrutura e fluxos de trabalho. 
              Tudo o que os desenvolvedores do Safra precisam em um só lugar.
            </p>
            
            <HeroActions />
          </div>
        </div>
        
        {/* Background Decorative Elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#B89C4A]/10 rounded-full blur-[120px]" />
        </div>
      </section>

      {/* Features Section */}
      <section className="w-full px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <FeatureCard 
            icon={<ShieldCheck className="h-10 w-10 text-[#B89C4A]" />}
            title="Segurança nativa"
            description="Integração total com os padrões de segurança do Banco Safra, garantindo conformidade em cada etapa."
          />
          <FeatureCard 
            icon={<Layers className="h-10 w-10 text-primary" />}
            title="Catálogo de APIs"
            description="Descubra e utilize APIs internas com documentação automática e testes em ambiente sandbox."
          />
          <FeatureCard 
            icon={<Code2 className="h-10 w-10 text-primary" />}
            title="Templates de Código"
            description="Inicie novos projetos em minutos com templates pré-configurados seguindo as melhores práticas."
          />
        </div>
      </section>

      {/* CTA Section */}
      <section className="w-full px-4 md:px-8">
        <div className="rounded-3xl bg-primary px-8 py-16 md:px-16 md:py-24 text-primary-foreground relative overflow-hidden">
          <div className="relative z-10 max-w-2xl">
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              Pronto para elevar o seu fluxo de trabalho?
            </h2>
            <p className="text-lg text-primary-foreground/80 mb-10">
              Junte-se a centenas de desenvolvedores que já estão utilizando o Safra IDP para construir produtos melhores e mais rápidos.
            </p>
            <CtaAction />
          </div>
          
          <div className="absolute top-0 right-0 h-full w-1/3 bg-white/5 -skew-x-12 translate-x-1/2" />
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="flex flex-col gap-4 p-8 rounded-2xl border border-border bg-card hover:shadow-lg transition-all group">
      <div className="p-3 rounded-xl bg-muted w-fit group-hover:bg-primary/5 transition-colors">
        {icon}
      </div>
      <h3 className="text-xl font-bold">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
      <Link href="#" className="flex items-center text-sm font-semibold text-primary mt-2">
        Saiba mais
        <ChevronRight size={16} />
      </Link>
    </div>
  );
}
