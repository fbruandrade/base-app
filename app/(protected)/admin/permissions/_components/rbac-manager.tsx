"use client"

import React, { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import {
  createExternalGroup,
  createExternalGroupMapping,
  createPermission,
  createRole,
  deleteExternalGroup,
  deleteExternalGroupMapping,
  deletePermission,
  deleteRole,
  listAcronymsForMapping,
  listExternalGroups,
  listPermissions,
  listRoles,
  setRolePermissions,
} from "../_actions/rbac-actions"
import { Checkbox } from "@/components/ui/checkbox"
import { Trash2 } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type Role = Awaited<ReturnType<typeof listRoles>>[number]
type Permission = Awaited<ReturnType<typeof listPermissions>>[number]
type ExternalGroup = Awaited<ReturnType<typeof listExternalGroups>>[number]
type AcronymLite = Awaited<ReturnType<typeof listAcronymsForMapping>>[number]

export function RbacManager() {
  const TAB_STORAGE_KEY = "admin.permissions.activeTab"
  const allowedTabs = useMemo(() => new Set(["roles", "permissions", "groups"]), [])

  const [activeTab, setActiveTab] = useState<string>("roles")
  const [loading, setLoading] = useState(true)
  const [roles, setRoles] = useState<Role[]>([])
  const [permissions, setPermissions] = useState<Permission[]>([])
  const [groups, setGroups] = useState<ExternalGroup[]>([])
  const [acronyms, setAcronyms] = useState<AcronymLite[]>([])

  const [selectedRoleId, setSelectedRoleId] = useState<string>("")
  const selectedRole = useMemo(
    () => roles.find(r => r.id === selectedRoleId) || null,
    [roles, selectedRoleId]
  )

  const [newRole, setNewRole] = useState({ key: "", name: "", description: "" })
  const [newPermission, setNewPermission] = useState({ key: "", name: "", description: "" })

  const [rolePermissionIds, setRolePermissionIds] = useState<string[]>([])

  const [newGroup, setNewGroup] = useState({ provider: "entra_id", externalId: "", name: "" })
  const [newMapping, setNewMapping] = useState({ groupId: "", roleId: "", acronymId: "__global__" })

  async function refreshAll() {
    setLoading(true)
    try {
      const [r, p, g, a] = await Promise.all([
        listRoles(),
        listPermissions(),
        listExternalGroups(),
        listAcronymsForMapping(),
      ])
      setRoles(r)
      setPermissions(p)
      setGroups(g)
      setAcronyms(a)

      if (!selectedRoleId && r.length > 0) {
        setSelectedRoleId(r[0].id)
      }
    } catch (e: any) {
      toast.error(e?.message || "Falha ao carregar configurações")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refreshAll()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    try {
      if (typeof window === "undefined") return
      const stored = window.localStorage.getItem(TAB_STORAGE_KEY)
      if (stored && allowedTabs.has(stored)) {
        setActiveTab(stored)
      }
    } catch {
      // ignore
    }
  }, [TAB_STORAGE_KEY, allowedTabs])

  useEffect(() => {
    if (!selectedRole) {
      setRolePermissionIds([])
      return
    }

    const ids = selectedRole.permissions.map(rp => rp.permissionId)
    setRolePermissionIds(ids)
  }, [selectedRole])

  if (loading) {
    return <div className="text-sm text-muted-foreground">Carregando configurações...</div>
  }

  return (
    <Tabs
      value={activeTab}
      onValueChange={(v) => {
        setActiveTab(v)
        try {
          window.localStorage.setItem(TAB_STORAGE_KEY, v)
        } catch {
          // ignore
        }
      }}
      className="w-full"
    >
      <TabsList className="w-full justify-start">
        <TabsTrigger value="roles">Papéis</TabsTrigger>
        <TabsTrigger value="permissions">Permissões</TabsTrigger>
        <TabsTrigger value="groups">Mapeamento de Grupos</TabsTrigger>
      </TabsList>

      <TabsContent value="roles" className="mt-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="text-base">Papéis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <Label>Novo papel</Label>
                <Input
                  placeholder="key (ex: editor_global)"
                  value={newRole.key}
                  onChange={(e) => setNewRole(prev => ({ ...prev, key: e.target.value.trim() }))}
                />
                <Input
                  placeholder="Nome"
                  value={newRole.name}
                  onChange={(e) => setNewRole(prev => ({ ...prev, name: e.target.value }))}
                />
                <Input
                  placeholder="Descrição (opcional)"
                  value={newRole.description}
                  onChange={(e) => setNewRole(prev => ({ ...prev, description: e.target.value }))}
                />
                <Button
                  className="w-full"
                  disabled={!newRole.key || !newRole.name}
                  onClick={async () => {
                    try {
                      await createRole({
                        key: newRole.key,
                        name: newRole.name,
                        description: newRole.description || undefined,
                      })
                      toast.success("Papel criado")
                      setNewRole({ key: "", name: "", description: "" })
                      await refreshAll()
                    } catch (e: any) {
                      toast.error(e?.message || "Falha ao criar papel")
                    }
                  }}
                >
                  Criar
                </Button>
              </div>

              <div className="border-t pt-4">
                <Label>Selecionar papel</Label>
                <Select value={selectedRoleId} onValueChange={setSelectedRoleId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((r) => (
                      <SelectItem key={r.id} value={r.id}>
                        {r.key}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Permissões do papel</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {!selectedRole ? (
                <div className="text-sm text-muted-foreground">Selecione um papel.</div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">{selectedRole.key}</Badge>
                    {selectedRole.isSystem && <Badge>system</Badge>}
                  </div>

                  <ScrollArea className="h-72 border rounded-md">
                    <div className="p-4 space-y-3">
                      {permissions.map((perm) => {
                        const checked = rolePermissionIds.includes(perm.id)
                        return (
                          <label
                            key={perm.id}
                            className="flex items-start gap-3 rounded-md border p-3 cursor-pointer hover:bg-muted/30"
                          >
                            <Checkbox
                              checked={checked}
                              onCheckedChange={(v) => {
                                const nextChecked = v === true
                                setRolePermissionIds((prev) =>
                                  nextChecked
                                    ? Array.from(new Set([...prev, perm.id]))
                                    : prev.filter((id) => id !== perm.id)
                                )
                              }}
                            />
                            <div className="space-y-1">
                              <div className="text-sm font-medium">{perm.key}</div>
                              {perm.description && (
                                <div className="text-xs text-muted-foreground">{perm.description}</div>
                              )}
                            </div>
                          </label>
                        )
                      })}
                    </div>
                  </ScrollArea>

                  <div className="flex items-center justify-between gap-3">
                    <Button
                      variant="outline"
                      disabled={selectedRole.isSystem}
                      onClick={async () => {
                        if (!selectedRole) return
                        try {
                          await deleteRole(selectedRole.id)
                          toast.success("Papel removido")
                          setSelectedRoleId("")
                          await refreshAll()
                        } catch (e: any) {
                          toast.error(e?.message || "Falha ao remover papel")
                        }
                      }}
                      className="gap-2"
                    >
                      <Trash2 size={16} />
                      Remover papel
                    </Button>

                    <Button
                      onClick={async () => {
                        if (!selectedRole) return
                        try {
                          await setRolePermissions(selectedRole.id, rolePermissionIds)
                          toast.success("Permissões atualizadas")
                          await refreshAll()
                        } catch (e: any) {
                          toast.error(e?.message || "Falha ao salvar permissões")
                        }
                      }}
                    >
                      Salvar
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      <TabsContent value="permissions" className="mt-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="text-base">Nova permissão</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Input
                placeholder="key (ex: acronym.team.manage)"
                value={newPermission.key}
                onChange={(e) => setNewPermission(prev => ({ ...prev, key: e.target.value.trim() }))}
              />
              <Input
                placeholder="Nome"
                value={newPermission.name}
                onChange={(e) => setNewPermission(prev => ({ ...prev, name: e.target.value }))}
              />
              <Input
                placeholder="Descrição (opcional)"
                value={newPermission.description}
                onChange={(e) => setNewPermission(prev => ({ ...prev, description: e.target.value }))}
              />
              <Button
                className="w-full"
                disabled={!newPermission.key || !newPermission.name}
                onClick={async () => {
                  try {
                    await createPermission({
                      key: newPermission.key,
                      name: newPermission.name,
                      description: newPermission.description || undefined,
                    })
                    toast.success("Permissão criada")
                    setNewPermission({ key: "", name: "", description: "" })
                    await refreshAll()
                  } catch (e: any) {
                    toast.error(e?.message || "Falha ao criar permissão")
                  }
                }}
              >
                Criar
              </Button>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Permissões cadastradas</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96 border rounded-md">
                <div className="p-4 space-y-3">
                  {permissions.map((p) => (
                    <div key={p.id} className="flex items-start justify-between gap-4 border rounded-md p-3">
                      <div className="space-y-1">
                        <div className="text-sm font-medium">{p.key}</div>
                        <div className="text-xs text-muted-foreground">{p.name}</div>
                        {p.description && (
                          <div className="text-xs text-muted-foreground">{p.description}</div>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive"
                        onClick={async () => {
                          try {
                            await deletePermission(p.id)
                            toast.success("Permissão removida")
                            await refreshAll()
                          } catch (e: any) {
                            toast.error(e?.message || "Falha ao remover permissão")
                          }
                        }}
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      <TabsContent value="groups" className="mt-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="text-base">Novo grupo externo</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Label>Provider</Label>
              <Select
                value={newGroup.provider}
                onValueChange={(v) => setNewGroup(prev => ({ ...prev, provider: v }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="entra_id">Entra ID</SelectItem>
                  <SelectItem value="okta">Okta</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
              <Input
                placeholder="externalId (ID do grupo)"
                value={newGroup.externalId}
                onChange={(e) => setNewGroup(prev => ({ ...prev, externalId: e.target.value.trim() }))}
              />
              <Input
                placeholder="Nome (opcional)"
                value={newGroup.name}
                onChange={(e) => setNewGroup(prev => ({ ...prev, name: e.target.value }))}
              />
              <Button
                className="w-full"
                disabled={!newGroup.externalId}
                onClick={async () => {
                  try {
                    await createExternalGroup({
                      provider: newGroup.provider,
                      externalId: newGroup.externalId,
                      name: newGroup.name || undefined,
                    })
                    toast.success("Grupo criado")
                    setNewGroup({ provider: "entra_id", externalId: "", name: "" })
                    await refreshAll()
                  } catch (e: any) {
                    toast.error(e?.message || "Falha ao criar grupo")
                  }
                }}
              >
                Criar
              </Button>

              <div className="border-t pt-4 space-y-2">
                <Label>Novo mapeamento</Label>
                <Select
                  value={newMapping.groupId}
                  onValueChange={(v) => setNewMapping(prev => ({ ...prev, groupId: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Grupo" />
                  </SelectTrigger>
                  <SelectContent>
                    {groups.map((g) => (
                      <SelectItem key={g.id} value={g.id}>
                        {g.provider}:{g.externalId}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={newMapping.roleId}
                  onValueChange={(v) => setNewMapping(prev => ({ ...prev, roleId: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Role" />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((r) => (
                      <SelectItem key={r.id} value={r.id}>
                        {r.key}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={newMapping.acronymId}
                  onValueChange={(v) => setNewMapping(prev => ({ ...prev, acronymId: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Escopo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__global__">Global</SelectItem>
                    {acronyms.map((a) => (
                      <SelectItem key={a.id} value={a.id}>
                        {a.code} - {a.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Button
                  className="w-full"
                  disabled={!newMapping.groupId || !newMapping.roleId}
                  onClick={async () => {
                    try {
                      await createExternalGroupMapping({
                        groupId: newMapping.groupId,
                        roleId: newMapping.roleId,
                        acronymId: newMapping.acronymId === "__global__" ? null : newMapping.acronymId,
                      })
                      toast.success("Mapeamento criado")
                      setNewMapping({ groupId: "", roleId: "", acronymId: "__global__" })
                      await refreshAll()
                    } catch (e: any) {
                      toast.error(e?.message || "Falha ao criar mapeamento")
                    }
                  }}
                >
                  Criar mapeamento
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Grupos e mapeamentos</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96 border rounded-md">
                <div className="p-4 space-y-4">
                  {groups.map((g) => (
                    <div key={g.id} className="border rounded-md p-3 space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="text-sm font-semibold">
                            {g.provider}:{g.externalId}
                          </div>
                          {g.name && <div className="text-xs text-muted-foreground">{g.name}</div>}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive"
                          onClick={async () => {
                            try {
                              await deleteExternalGroup(g.id)
                              toast.success("Grupo removido")
                              await refreshAll()
                            } catch (e: any) {
                              toast.error(e?.message || "Falha ao remover grupo")
                            }
                          }}
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>

                      {g.mappings.length === 0 ? (
                        <div className="text-xs text-muted-foreground italic">Nenhum mapeamento.</div>
                      ) : (
                        <div className="space-y-2">
                          {g.mappings.map((m) => (
                            <div
                              key={m.id}
                              className="flex items-center justify-between gap-3 border rounded-md p-2"
                            >
                              <div className="text-xs">
                                <span className="font-semibold">{m.role.key}</span>
                                <span className="text-muted-foreground">
                                  {" "}
                                  →
                                  {m.acronym ? ` ${m.acronym.code}` : " Global"}
                                </span>
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-destructive"
                                onClick={async () => {
                                  try {
                                    await deleteExternalGroupMapping(m.id)
                                    toast.success("Mapeamento removido")
                                    await refreshAll()
                                  } catch (e: any) {
                                    toast.error(e?.message || "Falha ao remover mapeamento")
                                  }
                                }}
                              >
                                <Trash2 size={14} />
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </ScrollArea>

              <div className="mt-4 text-xs text-muted-foreground">
                Dica: use mapeamentos globais para papéis de plataforma e mapeamentos por sigla para perfis
                operacionais (escopo do subsistema).
              </div>
            </CardContent>
          </Card>
        </div>
      </TabsContent>
    </Tabs>
  )
}
