"use client"

import Link from "next/link";
import { authClient, signOut } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { 
  LayoutDashboard, 
  LogOut,
  User as UserIcon
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

export function UserNav({ initialSession }: { initialSession?: any }) {
  const client = authClient as any
  const { data: session, isPending } = client.useSession({
    fetchOptions: {
      initialData: initialSession
    }
  });

  const currentSession = session || initialSession;

  if (isPending && !initialSession) {
    return (
      <div className="flex items-center gap-4">
        <div className="h-8 w-24 bg-muted animate-pulse rounded-md" />
        <div className="h-8 w-8 bg-muted animate-pulse rounded-full" />
      </div>
    );
  }

  if (currentSession) {
    const firstName = currentSession.user.name?.split(" ")[0] || "Usuário";
    const initials = currentSession.user.name
      ?.split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2) || "U";

    return (
      <div className="flex items-center gap-4">
        <span className="text-sm font-medium hidden sm:inline-block">
          Olá, {firstName}
        </span>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-8 w-8 rounded-full">
              <Avatar className="h-8 w-8">
                <AvatarImage src={currentSession.user.image || ""} alt={currentSession.user.name || ""} />
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{currentSession.user.name}</p>
                <p className="text-xs leading-none text-muted-foreground">
                  {currentSession.user.email}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              className="text-destructive focus:text-destructive cursor-pointer w-full flex items-center gap-2"
              onClick={async () => {
                await signOut({
                  fetchOptions: {
                    onSuccess: () => {
                      window.location.reload();
                    }
                  }
                });
              }}
            >
              <LogOut size={16} />
              <span>Sair</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <Link href="/signin">
        <Button variant="ghost" size="sm">
          Entrar
        </Button>
      </Link>
      <Link href="/signup">
        <Button size="sm">
          Começar agora
        </Button>
      </Link>
    </div>
  );
}
