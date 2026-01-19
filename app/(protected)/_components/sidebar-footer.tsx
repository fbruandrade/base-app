"use client"

import Link from "next/link";
import { 
  User,
  Sun,
  Moon,
  ChevronUp,
  LogOut,
  ShieldCheck,
  LayoutDashboard,
  UserRoundSearch
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { useTheme } from "next-themes";
import { signOut, authClient } from "@/lib/auth-client";
import React from "react";
import { usePathname } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { useAdminMode } from "@/components/providers/admin-mode-provider";

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
  href?: string;
}

function NavItem({ icon, label, active = false, onClick, href }: NavItemProps) {
  const content = (
    <div 
      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
        active 
          ? "bg-primary/10 text-primary" 
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      }`}
      onClick={onClick}
    >
      {icon}
      {label}
    </div>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
}

export function SidebarFooter({ initialSession }: { initialSession?: any }) {
  const pathname = usePathname();
  const [mounted, setMounted] = React.useState(false);
  const { theme, setTheme } = useTheme();
  const { isAdminMode, toggleAdminMode } = useAdminMode();
  // @ts-expect-error - Tipagem do authClient não está totalmente alinhada com o retorno do hook no app.
  const { data: session, isPending } = authClient.useSession({
    fetchOptions: {
      initialData: initialSession
    }
  });

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Usar a sessão do hook se estiver disponível, caso contrário usar a inicial
  // Após montar no cliente, o hook deve assumir o controle total
  const currentSession = mounted ? (session || initialSession) : initialSession;
  const user = currentSession?.user;
  const isImpersonated = !!currentSession?.session?.impersonatedBy || !!currentSession?.session?.metadata?.impersonatedBy;
  const isAdmin = user?.role === "admin";
  const effectiveIsAdminMode = isImpersonated ? false : (isAdminMode || pathname.startsWith("/admin"));
  const initials = user?.name
    ?.split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .substring(0, 2) || "U";

  const handleAdminToggle = () => {
    const nextMode = !effectiveIsAdminMode;
    toggleAdminMode();
    // Forçar recarregamento para garantir que o menu e a página reflitam o novo modo
    window.location.href = nextMode ? "/admin" : "/dashboard";
  };

  if (!mounted && !initialSession) {
    return null;
  }

  if (isPending && !initialSession) {
    return (
      <div className="px-3 space-y-1">
        <div className="mt-6 pt-6 border-t border-border px-3">
          <div className="flex w-full items-center gap-3 rounded-lg px-2 py-2 animate-pulse">
            <div className="h-10 w-10 shrink-0 rounded-full bg-muted" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-muted rounded w-3/4" />
              <div className="h-3 bg-muted rounded w-1/2" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!mounted) {
    return (
      <div className="px-3 space-y-1">
        <div className="mt-6 pt-6 border-t border-border px-3">
          <div className="flex w-full items-center gap-3 rounded-lg px-2 py-2">
            <div className="h-10 w-10 shrink-0 rounded-full bg-muted" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-muted rounded w-3/4" />
              <div className="h-3 bg-muted rounded w-1/2" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-3 space-y-1">
      {isAdmin && (
        <NavItem 
          icon={effectiveIsAdminMode ? <LayoutDashboard size={20} /> : <ShieldCheck size={20} />} 
          label={effectiveIsAdminMode ? "Ir para o Sistema" : "Administração"} 
          onClick={handleAdminToggle}
          active={effectiveIsAdminMode}
        />
      )}
      
      <div className="mt-6 pt-6 border-t border-border px-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors outline-none group relative">
              <div className="relative">
                <Avatar className="h-10 w-10 border border-border">
                  <AvatarImage src={user?.image || ""} alt={user?.name || "User"} />
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
                {isImpersonated && (
                  <div className="absolute -top-1 -right-1 bg-primary text-primary-foreground rounded-full p-0.5 border border-background shadow-sm" title="Usuário Personificado">
                    <UserRoundSearch size={10} strokeWidth={3} />
                  </div>
                )}
              </div>
              <div className="flex-1 overflow-hidden">
                <p className={`text-sm font-medium truncate flex items-center gap-1 ${isImpersonated ? 'text-primary' : ''}`}>
                  {user?.name || "Usuário"}
                </p>
                <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
              </div>
              <ChevronUp size={16} className="text-muted-foreground group-hover:text-foreground transition-colors" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="w-56 mb-2">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium leading-none">{user?.name || "Usuário"}</p>
                  {isImpersonated && (
                    <Badge variant="outline" className="h-4 text-[10px] px-1 py-0 border-primary text-primary">
                      Personificado
                    </Badge>
                  )}
                </div>
                <p className="text-xs leading-none text-muted-foreground">
                  {user?.email}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/profile" className="cursor-pointer w-full flex items-center gap-2">
                <User size={16} />
                <span>Meu Perfil</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {isImpersonated && (
              <>
                <DropdownMenuItem 
                  className="cursor-pointer w-full flex items-center gap-2 font-medium text-primary"
                  onClick={async () => {
                    await authClient.admin.stopImpersonating();
                    window.location.href = "/admin/users";
                  }}
                >
                  <UserRoundSearch size={16} />
                  <span>Sair do Personificamento</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
              </>
            )}
            <div className="flex items-center justify-between px-2 py-1.5">
              <div className="flex items-center gap-2">
                {theme === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
                <span className="text-sm">Tema {theme === 'dark' ? 'Escuro' : 'Claro'}</span>
              </div>
              <Switch 
                checked={theme === 'dark'} 
                onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')} 
              />
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              className="text-destructive focus:text-destructive cursor-pointer w-full flex items-center gap-2"
              onClick={async () => {
                await signOut({
                  fetchOptions: {
                    onSuccess: () => {
                      window.location.href = "/signin";
                    }
                  }
                });
              }}
            >
              <LogOut size={16} />
              <span>Sair da conta</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
