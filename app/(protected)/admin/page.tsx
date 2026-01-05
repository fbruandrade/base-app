import { getAdminStats, getRecentUsers } from "./_actions/admin-actions"
import { AdminStats } from "./_components/admin-stats"
import { RecentUsers } from "./_components/recent-users"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart3 } from "lucide-react"

export default async function AdminDashboardPage() {
  const [stats, recentUsers] = await Promise.all([
    getAdminStats(),
    getRecentUsers()
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Painel Administrativo</h1>
        <p className="text-muted-foreground">Visão geral da saúde e métricas do sistema.</p>
      </div>

      <AdminStats stats={stats} />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <RecentUsers users={recentUsers} />
        
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Atividade do Sistema</CardTitle>
            <CardDescription>
              Status dos principais serviços e integrações.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[300px] flex flex-col items-center justify-center text-muted-foreground">
            <BarChart3 size={48} className="mb-4 opacity-20" />
            <p>Gráficos de atividade em desenvolvimento.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
