"use client"

import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

export function PublicNav({ initialSession }: { initialSession?: any }) {
  const client = authClient as any
  const { data: session } = client.useSession({
    fetchOptions: {
      initialData: initialSession
    }
  });

  const currentSession = session || initialSession;

  return (
    <nav className="hidden md:flex items-center gap-6">
      <Link href="#" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
        Recursos
      </Link>
      <Link href="#" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
        Documentação
      </Link>
      <Link href="#" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
        Preços
      </Link>
      {currentSession && (
        <Link href="/dashboard">
          <Button size="sm" className="font-semibold">
            Ir para o Dashboard
          </Button>
        </Link>
      )}
    </nav>
  );
}
