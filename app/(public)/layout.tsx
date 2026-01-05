import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { ModeToggle } from "@/components/mode-toggle";
import { UserNav } from "@/components/user-nav";
import { PublicNav } from "@/components/public-nav";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground transition-colors duration-300">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="w-full flex h-16 items-center justify-between px-4 md:px-8">
          <div className="flex items-center gap-2">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#B89C4A] text-white">
                <ShieldCheck size={20} />
              </div>
              <span className="text-xl font-bold tracking-tight">
                Safra<span className="text-[#B89C4A]">IDP</span>
              </span>
            </Link>
          </div>

          <PublicNav initialSession={session} />

          <div className="flex items-center gap-4">
            <ModeToggle />
            <UserNav initialSession={session} />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/50 py-12">
        <div className="w-full px-4 md:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#B89C4A] text-white">
                  <ShieldCheck size={14} />
                </div>
                <span className="text-lg font-bold tracking-tight">
                  Safra<span className="text-[#B89C4A]">IDP</span>
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                Plataforma interna de desenvolvimento para o Banco Safra.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold mb-4">Produto</h3>
              <ul className="space-y-2">
                <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">Recursos</Link></li>
                <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">APIs</Link></li>
                <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">Segurança</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold mb-4">Suporte</h3>
              <ul className="space-y-2">
                <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">Documentação</Link></li>
                <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">Guias</Link></li>
                <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">FAQ</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold mb-4">Legal</h3>
              <ul className="space-y-2">
                <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">Privacidade</Link></li>
                <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">Termos</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-xs text-muted-foreground">
              © {new Date().getFullYear()} Safra IDP. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
