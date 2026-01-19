import Link from "next/link";
import { 
  ShieldCheck,
} from "lucide-react";
import { SidebarFooter } from "@/app/(protected)/_components/sidebar-footer";
import { SidebarNav } from "@/app/(protected)/_components/sidebar-nav";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { AdminModeProvider } from "@/components/providers/admin-mode-provider";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const isImpersonated =
    !!(session as any)?.session?.impersonatedBy ||
    !!(session as any)?.session?.metadata?.impersonatedBy;

  return (
    <AdminModeProvider isImpersonated={isImpersonated}>
      <div className="flex min-h-screen bg-background text-foreground font-sans">
        {/* Sidebar */}
        <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-border bg-sidebar flex flex-col justify-between py-6">
          <div>
            {/* Logo */}
            <div className="px-6 mb-10 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B89C4A] text-white shadow-sm">
                 <ShieldCheck size={24} />
              </div>
              <div>
                <h1 className="text-lg font-bold leading-none text-primary">Safra<span className="text-[#B89C4A]">IDP</span></h1>
                <p className="text-[10px] text-muted-foreground mt-1 uppercase tracking-tighter font-medium">Internal Developer Portal</p>
              </div>
            </div>

            {/* Navigation */}
            <SidebarNav />
          </div>

          {/* Sidebar Footer */}
          <SidebarFooter initialSession={session} />
        </aside>

        {/* Main Content */}
        <main className="ml-64 flex-1 flex flex-col min-h-screen">
          <div className="flex-1 p-8">
            {children}
          </div>

          {/* Footer */}
          <footer className="border-t border-border bg-background/50 px-8 py-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="text-xs text-muted-foreground">
                © {new Date().getFullYear()} IDP Safra. Todos os direitos reservados.
              </div>
              
              <div className="flex items-center gap-6">
                <Link href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">FAQ</Link>
                <Link href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">Suporte</Link>
                <Link href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">Documentação</Link>
                <Link href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">Termos</Link>
                <Link href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">Privacidade</Link>
              </div>
            </div>
          </footer>
        </main>
      </div>
    </AdminModeProvider>
  );
}

function NavItem({ icon, label, href = "#", active = false }: { icon: React.ReactNode, label: string, href?: string, active?: boolean }) {
  return (
    <Link 
      href={href} 
      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
        active 
          ? "bg-primary/10 text-primary" 
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      }`}
    >
      {icon}
      {label}
    </Link>
  );
}
