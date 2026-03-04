"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAdminMode } from "@/components/providers/admin-mode-provider";
import { useState } from "react";
import { 
  LayoutDashboard, 
  Layers, 
  Box, 
  BarChart3, 
  FileText, 
  Tag,
  Users,
  ShieldAlert,
  Settings,
  Database,
  Lock,
  Plus,
  ChevronDown,
  ChevronRight,
  FolderOpen,
  Server
} from "lucide-react";

export function NavItem({
  icon,
  label,
  href = "#",
  active = false,
  isSubItem = false,
  variant = "default",
}: {
  icon: React.ReactNode,
  label: string,
  href?: string,
  active?: boolean,
  isSubItem?: boolean,
  variant?: "default" | "primary",
}) {
  return (
    <Link 
      href={href} 
      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
        variant === "primary"
          ? `bg-primary text-primary-foreground hover:bg-primary/90 ${active ? "bg-primary/90" : ""}`
          : active
            ? "bg-primary/10 text-primary"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
      } ${isSubItem ? "pl-9 py-1.5 text-xs" : ""}`}
    >
      {icon}
      {label}
    </Link>
  );
}

export function NavGroup({ 
  icon, 
  label, 
  active = false, 
  children,
  initialOpen = false
}: { 
  icon: React.ReactNode, 
  label: string, 
  active?: boolean,
  children: React.ReactNode,
  initialOpen?: boolean
}) {
  const [isOpen, setIsOpen] = useState(initialOpen);

  return (
    <div className="space-y-1">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
          active 
            ? "text-primary bg-primary/5" 
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        }`}
      >
        <div className="flex items-center gap-3">
          {icon}
          {label}
        </div>
        {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
      </button>
      {isOpen && (
        <div className="space-y-1">
          {children}
        </div>
      )}
    </div>
  );
}

export function SidebarNav() {
  const pathname = usePathname();
  const { isAdminMode, isImpersonated } = useAdminMode();
  
  // Determinar se o grupo Catálogos deve estar aberto
  const isCatalogActive =
    pathname.startsWith("/acronym") ||
    pathname.startsWith("/projects") ||
    pathname.startsWith("/applications") ||
    pathname.startsWith("/apis");

  // Em rotas administrativas, sempre exibir o menu admin (exceto durante impersonation).
  const shouldShowAdminMenu = !isImpersonated && (isAdminMode || pathname.startsWith("/admin"));

  if (shouldShowAdminMenu) {
    return (
      <nav className="space-y-1 px-3">
        <NavItem icon={<ShieldAlert size={20} />} label="Painel Admin" href="/admin" active={pathname === "/admin"} />
        <NavItem icon={<Users size={20} />} label="Usuários" href="/admin/users" active={pathname === "/admin/users"} />
        <NavItem icon={<Lock size={20} />} label="Permissões" href="/admin/permissions" active={pathname === "/admin/permissions"} />
        <NavItem icon={<Database size={20} />} label="Logs do Sistema" href="/admin/logs" active={pathname === "/admin/logs"} />
        <NavGroup
          icon={<Server size={20} />}
          label="Infraestrutura"
          active={pathname.startsWith("/admin/infra")}
          initialOpen={pathname.startsWith("/admin/infra")}
        >
          <NavItem icon={<Server size={16} />} label="Targets" href="/admin/infra" active={pathname === "/admin/infra"} isSubItem />
          <NavItem icon={<Server size={16} />} label="Providers" href="/admin/infra/providers" active={pathname === "/admin/infra/providers"} isSubItem />
        </NavGroup>
        <NavItem icon={<Settings size={20} />} label="Configurações Globais" href="/admin/settings" active={pathname === "/admin/settings"} />
      </nav>
    );
  }

  return (
    <nav className="space-y-1 px-3">
      <NavItem icon={<LayoutDashboard size={20} />} label="Dashboard" href="/dashboard" active={pathname === "/dashboard"} />
      <NavItem icon={<Plus size={20} />} label="Criar Recurso" href="/dashboard?create=1" variant="primary" />
      
      <NavGroup 
        icon={<FolderOpen size={20} />} 
        label="Catálogos" 
        active={isCatalogActive}
        initialOpen={isCatalogActive}
      >
        <NavItem icon={<Tag size={16} />} label="Siglas" href="/acronym" active={pathname.startsWith("/acronym")} isSubItem />
        <NavItem icon={<FolderOpen size={16} />} label="Projetos" href="/projects" active={pathname.startsWith("/projects")} isSubItem />
        <NavItem icon={<Box size={16} />} label="Aplicações" href="/applications" active={pathname.startsWith("/applications")} isSubItem />
        <NavItem icon={<Layers size={16} />} label="Catálogo de APIs" href="/apis" active={pathname.startsWith("/apis")} isSubItem />
      </NavGroup>

      <NavItem icon={<BarChart3 size={20} />} label="Observabilidade" />
      <NavItem icon={<FileText size={20} />} label="Documentação" />
    </nav>
  );
}
