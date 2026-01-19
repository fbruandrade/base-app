"use client"

import React, { useEffect, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"
import { useAuthz } from "@/hooks/use-authz"
import {
  addAcronymTeamMember,
  createAcronymTeam,
  listAcronymTeams,
  listRoles,
  removeAcronymTeamMember,
  searchUsers,
} from "@/app/(protected)/acronym/_actions/team-actions"

type Role = { id: string; key: string; name: string }
type User = { id: string; name: string; email: string }
type Team = {
  id: string
  name: string
  type: string | null
  members: {
    user: User
    role: Role
  }[]
}

export function AcronymTeamsManager({
  acronymId,
}: {
  acronymId: string
}) {
  const authz = useAuthz(acronymId)

  const [loading, setLoading] = useState(true)
  const [teams, setTeams] = useState<Team[]>([])
  const [roles, setRoles] = useState<Role[]>([])

  const [createOpen, setCreateOpen] = useState(false)
  const [newTeamName, setNewTeamName] = useState("")
  const [newTeamType, setNewTeamType] = useState("")

  const [addOpenTeamId, setAddOpenTeamId] = useState<string | null>(null)
  const [userQuery, setUserQuery] = useState("")
  const [userOptions, setUserOptions] = useState<User[]>([])
  const [selectedUserId, setSelectedUserId] = useState<string>("")
  const [selectedRoleId, setSelectedRoleId] = useState<string>("")

  const selectedTeam = useMemo(
    () => teams.find(t => t.id === addOpenTeamId) || null,
    [teams, addOpenTeamId]
  )

  async function refresh() {
    setLoading(true)
    try {
      const [t, r] = await Promise.all([
        listAcronymTeams(acronymId),
        listRoles(),
      ])
      setTeams(t as any)
      setRoles(r as any)
      if (!selectedRoleId) {
        const dev = (r as any as Role[]).find(x => x.key === "developer")
        if (dev) setSelectedRoleId(dev.id)
      }
    } catch (e: any) {
      toast.error(e?.message || "Falha ao carregar times")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [acronymId])

  useEffect(() => {
    let cancelled = false

    async function run() {
      const q = userQuery.trim()
      if (q.length < 2) {
        setUserOptions([])
        return
      }
      const result = await searchUsers(q)
      if (!cancelled) setUserOptions(result as any)
    }

    run()
    return () => {
      cancelled = true
    }
  }, [userQuery])

  const handleCreateTeam = async () => {
    try {
      await createAcronymTeam({
        acronymId,
        name: newTeamName,
        type: newTeamType || undefined,
      })
      toast.success("Time criado")
      setCreateOpen(false)
      setNewTeamName("")
      setNewTeamType("")
      await refresh()
    } catch (e: any) {
      toast.error(e?.message || "Falha ao criar time")
    }
  }

  const handleAddMember = async () => {
    if (!addOpenTeamId) return
    try {
      await addAcronymTeamMember({
        teamId: addOpenTeamId,
        userId: selectedUserId,
        roleId: selectedRoleId,
      })
      toast.success("Membro adicionado")
      setUserQuery("")
      setUserOptions([])
      setSelectedUserId("")
      await refresh()
    } catch (e: any) {
      toast.error(e?.message || "Falha ao adicionar membro")
    }
  }

  const handleRemove = async (teamId: string, userId: string) => {
    try {
      await removeAcronymTeamMember({ teamId, userId })
      toast.success("Membro removido")
      await refresh()
    } catch (e: any) {
      toast.error(e?.message || "Falha ao remover membro")
    }
  }

  if (loading) {
    return <div className="text-sm text-muted-foreground">Carregando times...</div>
  }

  if (authz.loading) {
    return <div className="text-sm text-muted-foreground">Carregando permissões...</div>
  }

  const canManage = authz.has("acronym.team.manage")

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b pb-2">
        <h4 className="text-sm font-semibold">Times (novo)</h4>
        {canManage && (
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button type="button" variant="outline" size="sm">
                Criar time
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Criar time</DialogTitle>
                <DialogDescription>
                  Crie um time dentro desta sigla e depois adicione membros.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Nome</Label>
                  <Input value={newTeamName} onChange={(e) => setNewTeamName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Tipo (opcional)</Label>
                  <Input
                    value={newTeamType}
                    onChange={(e) => setNewTeamType(e.target.value)}
                    placeholder="ex.: delivery, dev"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  onClick={handleCreateTeam}
                  disabled={!newTeamName.trim()}
                >
                  Criar
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {teams.length === 0 ? (
        <p className="text-sm text-muted-foreground italic">Nenhum time criado ainda.</p>
      ) : (
        <div className="space-y-4">
          {teams.map((team) => (
            <div key={team.id} className="border rounded-lg p-4 space-y-3 bg-muted/10">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="font-semibold">{team.name}</div>
                  {team.type ? (
                    <div className="text-xs text-muted-foreground">Tipo: {team.type}</div>
                  ) : null}
                </div>

                {canManage && (
                  <Dialog
                    open={addOpenTeamId === team.id}
                    onOpenChange={(open) => {
                      setAddOpenTeamId(open ? team.id : null)
                      setSelectedUserId("")
                      setUserQuery("")
                      setUserOptions([])
                    }}
                  >
                    <DialogTrigger asChild>
                      <Button type="button" variant="outline" size="sm">
                        Adicionar membro
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Adicionar membro</DialogTitle>
                        <DialogDescription>
                          Selecione um usuário e atribua um perfil para este time.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Buscar usuário</Label>
                          <Input
                            value={userQuery}
                            onChange={(e) => setUserQuery(e.target.value)}
                            placeholder="Nome ou e-mail"
                          />
                          {userOptions.length > 0 && (
                            <div className="border rounded-md overflow-hidden">
                              {userOptions.map((u) => (
                                <button
                                  key={u.id}
                                  type="button"
                                  className={`w-full text-left px-3 py-2 text-sm hover:bg-muted ${
                                    selectedUserId === u.id ? "bg-primary/10" : ""
                                  }`}
                                  onClick={() => setSelectedUserId(u.id)}
                                >
                                  <div className="font-medium">{u.name}</div>
                                  <div className="text-xs text-muted-foreground">{u.email}</div>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label>Perfil</Label>
                          <Select value={selectedRoleId} onValueChange={setSelectedRoleId}>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione o perfil" />
                            </SelectTrigger>
                            <SelectContent>
                              {roles.map((r) => (
                                <SelectItem key={r.id} value={r.id}>
                                  {r.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button
                          type="button"
                          onClick={handleAddMember}
                          disabled={!selectedUserId || !selectedRoleId}
                        >
                          Adicionar
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                )}
              </div>

              <div className="space-y-2">
                <div className="text-xs uppercase tracking-wider text-muted-foreground">Membros</div>
                {team.members.length === 0 ? (
                  <div className="text-sm text-muted-foreground italic">Sem membros.</div>
                ) : (
                  <div className="space-y-2">
                    {team.members.map((m) => (
                      <div
                        key={m.user.id}
                        className="flex items-center justify-between gap-3 rounded-md border bg-background px-3 py-2"
                      >
                        <div>
                          <div className="text-sm font-medium">{m.user.name}</div>
                          <div className="text-xs text-muted-foreground">{m.user.email}</div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-xs text-muted-foreground">{m.role.name}</div>
                          {canManage && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="text-destructive"
                              onClick={() => handleRemove(team.id, m.user.id)}
                            >
                              Remover
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {!canManage && teams.length > 0 && selectedTeam ? null : null}
    </div>
  )
}
