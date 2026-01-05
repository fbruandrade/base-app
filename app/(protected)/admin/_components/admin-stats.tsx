import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Tag, ShieldCheck, Activity } from "lucide-react"

interface AdminStatsProps {
  stats: {
    totalUsers: number
    totalAcronyms: number
    activeAcronyms: number
    totalSessions: number
  }
}

export function AdminStats({ stats }: AdminStatsProps) {
  const items = [
    {
      title: "Total de Usuários",
      value: stats.totalUsers,
      icon: <Users className="h-4 w-4 text-muted-foreground" />,
      description: "Usuários cadastrados no sistema"
    },
    {
      title: "Total de Siglas",
      value: stats.totalAcronyms,
      icon: <Tag className="h-4 w-4 text-muted-foreground" />,
      description: "Siglas corporativas registradas"
    },
    {
      title: "Siglas Ativas",
      value: stats.activeAcronyms,
      icon: <ShieldCheck className="h-4 w-4 text-muted-foreground" />,
      description: "Siglas com status 'Ativo'"
    },
    {
      title: "Sessões Ativas",
      value: stats.totalSessions,
      icon: <Activity className="h-4 w-4 text-muted-foreground" />,
      description: "Sessões de usuários não expiradas"
    }
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {items.map((item, index) => (
        <Card key={index}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {item.title}
            </CardTitle>
            {item.icon}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{item.value}</div>
            <p className="text-xs text-muted-foreground">
              {item.description}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
