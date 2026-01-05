import Link from "next/link";
import {ShieldCheck} from "lucide-react";
import { ModeToggle } from "@/components/mode-toggle";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Lado Esquerdo - Informativo */}
      <div className="relative hidden w-1/2 flex-col justify-between p-12 lg:flex border-r border-border bg-muted/30">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <div 
            className="absolute inset-0 bg-gradient-to-br from-primary/5 to-background opacity-50" 
          />
          {/* Adicionando um efeito de luz suave para simular a imagem */}
          <div className="absolute top-[-10%] left-[-10%] h-[60%] w-[60%] rounded-full bg-primary/10 blur-[120px]" />
        </div>
        {/* Logo */}
        <div className="px-6 mb-10 flex items-center gap-3 relative z-10">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#B89C4A] text-white shadow-[0_0_20px_rgba(184,156,74,0.3)]">
            <ShieldCheck size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-bold leading-none tracking-tight text-foreground flex items-center">
              Safra<span className="text-[#B89C4A] ml-0.5">IDP</span>
            </h1>
            <p className="text-[11px] text-muted-foreground mt-1.5 uppercase tracking-wider font-semibold">
              Internal Developer Portal
            </p>
          </div>
        </div>

        <div className="relative z-10 mb-20 max-w-lg">
          <h1 className="text-5xl font-bold leading-tight tracking-tight">
            Construindo o futuro <br />
            <span className="text-[#B89C4A]">governando o presente.</span>
          </h1>
          <p className="mt-8 text-lg text-muted-foreground leading-relaxed">
            Gerencie APIs, implemente modelos de IA e escale aplicações seguras através do nosso Portal do Desenvolvedor (IDP).
          </p>
        </div>

        <div className="relative z-10 text-xs text-muted-foreground top-5">
          © {new Date().getFullYear()} Safra IDP. Todos os direitos reservados.
        </div>
      </div>

      {/* Lado Direito - Formulário */}
      <div className="flex w-full flex-col lg:w-1/2 relative">
        {/* Theme Toggle em posição absoluta para fácil acesso */}
        <div className="absolute top-8 right-8 z-50">
          <ModeToggle />
        </div>

        <div className="flex flex-1 flex-col justify-center px-8 sm:px-12 md:px-24 lg:px-32 xl:px-40">
          {children}
        </div>
        
        <div className="pb-8 text-center text-xs text-muted-foreground">
          <div className="flex justify-center gap-6">
            <Link href="#" className="hover:text-foreground transition-colors">FAQ</Link>
            <Link href="#" className="hover:text-foreground transition-colors">Suporte</Link>
            <Link href="#" className="hover:text-foreground transition-colors">Privacidade</Link>
            <Link href="#" className="hover:text-foreground transition-colors">Termos</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
