import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { getGlobalRoleLabel } from "@/lib/global-roles"

interface RecentUsersProps {
  users: {
    id: string
    name: string
    email: string
    role: string | null
    createdAt: Date
    image: string | null
  }[]
}

export function RecentUsers({ users }: RecentUsersProps) {
  return (
    <Card className="col-span-3">
      <CardHeader>
        <CardTitle>Usuários Recentes</CardTitle>
        <CardDescription>
          Os últimos usuários que se cadastraram no sistema.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-8">
          {users.map((user) => {
            const initials = user.name
              ?.split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase()
              .substring(0, 2) || "U";

            return (
              <div key={user.id} className="flex items-center">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={user.image || ""} alt="Avatar" />
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
                <div className="ml-4 space-y-1">
                  <p className="text-sm font-medium leading-none">{user.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {user.email}
                  </p>
                </div>
                <div className="ml-auto">
                  <Badge variant={user.role === "admin" ? "default" : "secondary"}>
                    {getGlobalRoleLabel(user.role)}
                  </Badge>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  )
}
