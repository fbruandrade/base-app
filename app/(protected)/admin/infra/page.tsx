import { Server } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { InfraTargetManager } from "./_components/infra-target-manager"
import { Toaster } from "@/components/ui/sonner"

export default function AdminInfraPage() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex items-center gap-2">
        <Server className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold tracking-tight">Infraestrutura — Targets</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Targets de Infraestrutura</CardTitle>
          <CardDescription>
            Gerencie os destinos de infraestrutura (clusters, ambientes) que podem ser vinculados às aplicações por ambiente.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <InfraTargetManager />
        </CardContent>
      </Card>
      <Toaster />
    </div>
  )
}
