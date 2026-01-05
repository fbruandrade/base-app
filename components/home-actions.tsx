"use client"

import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export function HeroActions() {
  const { data: session } = useSession();

  if (session) {
    return (
      <div className="flex flex-col sm:flex-row gap-4">
        <Link href="/dashboard">
          <Button size="lg" className="h-12 px-8 text-base font-semibold">
            Ir para o Dashboard
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </Link>
        <Link href="#">
          <Button size="lg" variant="outline" className="h-12 px-8 text-base font-semibold">
            Ver documentação
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row gap-4">
      <Link href="/signup">
        <Button size="lg" className="h-12 px-8 text-base font-semibold">
          Começar agora
          <ArrowRight className="ml-2 h-5 w-5" />
        </Button>
      </Link>
      <Link href="#">
        <Button size="lg" variant="outline" className="h-12 px-8 text-base font-semibold">
          Ver documentação
        </Button>
      </Link>
    </div>
  );
}

export function CtaAction() {
  const { data: session } = useSession();

  if (session) {
    return (
      <Link href="/dashboard">
        <Button size="lg" variant="secondary" className="h-12 px-8 text-base font-semibold">
          Acessar meu Dashboard
        </Button>
      </Link>
    );
  }

  return (
    <Link href="/signup">
      <Button size="lg" variant="secondary" className="h-12 px-8 text-base font-semibold">
        Criar conta gratuita
      </Button>
    </Link>
  );
}
