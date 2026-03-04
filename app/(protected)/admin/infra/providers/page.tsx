import { Server } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { InfraProviderManager } from "../_components/infra-provider-manager"
import { Toaster } from "@/components/ui/sonner"

export default function AdminInfraProvidersPage() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex items-center gap-2">
        <Server className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold tracking-tight">Infraestrutura — Providers</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Providers de Infraestrutura</CardTitle>
          <CardDescription>
            Cadastre os tipos de infraestrutura disponíveis (OpenShift, EKS, AKS, OKE, etc.).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <InfraProviderManager />
        </CardContent>
      </Card>
      <Toaster />
    </div>
  )
}
