import { ShieldAlert } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { RbacManager } from "./_components/rbac-manager"
import { Toaster } from "@/components/ui/sonner"

export default function AdminPermissionsPage() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex items-center gap-2">
        <ShieldAlert className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold tracking-tight">Permissões & RBAC</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Configuração</CardTitle>
          <CardDescription>
            Gerencie papéis (roles), permissões e mapeamentos de grupos externos (SSO).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RbacManager />
        </CardContent>
      </Card>
      <Toaster />
    </div>
  )
}
