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
  deleteExternalGroup,
  deleteExternalGroupMapping,
  deletePermission,
  deleteRole,
  listAcronymsForMapping,
  listExternalGroups,
  listOrgRoles,
  listPermissions,
  listRoles,
  setRolePermissions,
} from "../_actions/rbac-actions"
import { Switch } from "@/components/ui/switch"
import { Trash2 } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  GLOBAL_ROLE_ALIASES,
  GLOBAL_ROLE_LABELS,
  GLOBAL_ROLE_ORDER,
  getGlobalRoleLabel,
} from "@/lib/global-roles"

type Role = Awaited<ReturnType<typeof listRoles>>[number]
type Permission = Awaited<ReturnType<typeof listPermissions>>[number]
type ExternalGroup = Awaited<ReturnType<typeof listExternalGroups>>[number]
type AcronymLite = Awaited<ReturnType<typeof listAcronymsForMapping>>[number]
type OrgRole = Awaited<ReturnType<typeof listOrgRoles>>[number]

type PermissionItem = {
  id?: string
  key: string
  name?: string | null
  description?: string | null
}

type PermissionDisplay = PermissionItem & {
  group: string
  action: string
}

type PermissionGroup = {
  group: string
  items: PermissionDisplay[]
}

const GLOBAL_ROLE_HINT = GLOBAL_ROLE_ORDER.map((key) => GLOBAL_ROLE_LABELS[key]).join(", ")

function resolveGlobalRoles(roles: Role[]): Role[] {
  const byKey = new Map(roles.map((role) => [role.key, role]))
  const result: Role[] = []

  for (const key of GLOBAL_ROLE_ORDER) {
    const role = GLOBAL_ROLE_ALIASES[key]
      .map((alias) => byKey.get(alias))
      .find(Boolean)
    if (role) result.push(role)
  }

  return result
}

function buildPermissionGroups(items: PermissionItem[], search: string): PermissionGroup[] {
  const query = search.trim().toLowerCase()
  const filtered = query
    ? items.filter((item) => {
        const haystack = [item.key, item.name, item.description]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
        return haystack.includes(query)
      })
    : items

  const grouped = new Map<string, PermissionDisplay[]>()
  for (const item of filtered) {
    const parts = item.key.split(".")
    const group = parts.shift() || "geral"
    const action = parts.length > 0 ? parts.join(".") : item.key
    const display: PermissionDisplay = { ...item, group, action }
    if (!grouped.has(group)) grouped.set(group, [])
    grouped.get(group)?.push(display)
  }

  return Array.from(grouped.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([group, entries]) => ({
      group,
      items: entries.sort((a, b) => a.key.localeCompare(b.key)),
    }))
}

export function RbacManager() {
  const TAB_STORAGE_KEY = "admin.permissions.activeTab"
  const allowedTabs = useMemo(() => new Set(["roles", "permissions", "groups"]), [])

  const [activeTab, setActiveTab] = useState<string>("roles")
  const [loading, setLoading] = useState(true)
  const [roles, setRoles] = useState<Role[]>([])
  const [permissions, setPermissions] = useState<Permission[]>([])
  const [orgRoles, setOrgRoles] = useState<OrgRole[]>([])
  const [groups, setGroups] = useState<ExternalGroup[]>([])
  const [acronyms, setAcronyms] = useState<AcronymLite[]>([])

  const [roleScope, setRoleScope] = useState<"global" | "acronym">("global")
  const [selectedRoleId, setSelectedRoleId] = useState<string>("")
  const [selectedOrgRoleKey, setSelectedOrgRoleKey] = useState<string>("")
  const selectedOrgRole = useMemo(
    () => orgRoles.find(r => r.key === selectedOrgRoleKey) || null,
    [orgRoles, selectedOrgRoleKey]
  )

  const [newPermission, setNewPermission] = useState({ key: "", name: "", description: "" })

  const [rolePermissionIds, setRolePermissionIds] = useState<string[]>([])
  const [permissionSearch, setPermissionSearch] = useState("")

  const [newGroup, setNewGroup] = useState({ provider: "entra_id", externalId: "", name: "" })
  const [newMapping, setNewMapping] = useState({ groupId: "", roleId: "", acronymId: "__global__" })

  const globalRoles = useMemo(() => resolveGlobalRoles(roles), [roles])
  const selectedRole = useMemo(
    () => globalRoles.find(r => r.id === selectedRoleId) || null,
    [globalRoles, selectedRoleId]
  )

  async function refreshAll() {
    setLoading(true)
    try {
      const [r, p, g, a, o] = await Promise.all([
        listRoles(),
        listPermissions(),
        listExternalGroups(),
        listAcronymsForMapping(),
        listOrgRoles(),
      ])
      setRoles(r)
      setPermissions(p)
      setGroups(g)
      setAcronyms(a)
      setOrgRoles(o)

      const filteredRoles = resolveGlobalRoles(r)
      if (!selectedRoleId || !filteredRoles.some(role => role.id === selectedRoleId)) {
        setSelectedRoleId(filteredRoles[0]?.id ?? "")
      }
      if (!selectedOrgRoleKey || !o.some(role => role.key === selectedOrgRoleKey)) {
        setSelectedOrgRoleKey(o[0]?.key ?? "")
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

  const permissionIndex = useMemo(() => {
    return new Map(permissions.map((p) => [p.key, p]))
  }, [permissions])

  const orgPermissionSet = useMemo(() => {
    return new Set(selectedOrgRole?.permissionKeys ?? [])
  }, [selectedOrgRole])

  const permissionItems = useMemo<PermissionItem[]>(() => {
    const base = permissions.map((p) => ({
      id: p.id,
      key: p.key,
      name: p.name,
      description: p.description,
    }))

    if (roleScope === "global") return base

    const missing: PermissionItem[] = []
    for (const key of orgPermissionSet) {
      if (!permissionIndex.has(key)) {
        missing.push({ key, name: key })
      }
    }

    return [...base, ...missing].sort((a, b) => a.key.localeCompare(b.key))
  }, [permissions, roleScope, orgPermissionSet, permissionIndex])

  const permissionGroups = useMemo(() => {
    return buildPermissionGroups(permissionItems, permissionSearch)
  }, [permissionItems, permissionSearch])

  const catalogPermissionGroups = useMemo(() => {
    const base = permissions.map((p) => ({
      id: p.id,
      key: p.key,
      name: p.name,
      description: p.description,
    }))
    return buildPermissionGroups(base, "")
  }, [permissions])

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
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <div className="text-sm font-medium">Gestão de papéis</div>
            <div className="text-xs text-muted-foreground">
              Selecione o escopo e edite as permissões por aplicação.
            </div>
          </div>
          <Tabs value={roleScope} onValueChange={(v) => setRoleScope(v as "global" | "acronym")}>
            <TabsList>
              <TabsTrigger value="global">Globais</TabsTrigger>
              <TabsTrigger value="acronym">Sigla</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="text-base">
                {roleScope === "global" ? "Papéis globais" : "Papéis da sigla"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {roleScope === "global" ? (
                <>
                  <div className="text-xs text-muted-foreground">
                    Papéis globais são fixos: {GLOBAL_ROLE_HINT}.
                  </div>
                  <div className="border-t pt-4 space-y-2">
                    <Label>Selecionar papel global</Label>
                    <Select value={selectedRoleId} onValueChange={setSelectedRoleId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        {globalRoles.map((r) => (
                          <SelectItem key={r.id} value={r.id}>
                            {getGlobalRoleLabel(r.key)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-2">
                    <Label>Selecionar papel da sigla</Label>
                    <Select value={selectedOrgRoleKey} onValueChange={setSelectedOrgRoleKey}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        {orgRoles.map((r) => (
                          <SelectItem key={r.key} value={r.key}>
                            {r.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Papéis de sigla são fixos no código. Para alterar, edite `lib/org-roles.ts`.
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Permissões por aplicação</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {roleScope === "global" && !selectedRole ? (
                <div className="text-sm text-muted-foreground">Selecione um papel global.</div>
              ) : roleScope === "acronym" && !selectedOrgRole ? (
                <div className="text-sm text-muted-foreground">Selecione um papel da sigla.</div>
              ) : (
                <>
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-wrap items-center gap-2">
                      {roleScope === "global" && selectedRole ? (
                        <>
                          <Badge variant="secondary">{getGlobalRoleLabel(selectedRole.key)}</Badge>
                          {selectedRole.isSystem && <Badge>system</Badge>}
                        </>
                      ) : null}
                      {roleScope === "acronym" && selectedOrgRole ? (
                        <>
                          <Badge variant="secondary">{selectedOrgRole.label}</Badge>
                          <Badge variant="outline">sigla</Badge>
                        </>
                      ) : null}
                    </div>
                    <Input
                      placeholder="Buscar permissão"
                      value={permissionSearch}
                      onChange={(e) => setPermissionSearch(e.target.value)}
                      className="max-w-xs"
                    />
                  </div>

                  <ScrollArea className="h-96 border rounded-md">
                    <div className="p-4 space-y-6">
                      {permissionGroups.length === 0 ? (
                        <div className="text-sm text-muted-foreground">Nenhuma permissão encontrada.</div>
                      ) : (
                        permissionGroups.map((group) => {
                          const groupIds = group.items
                            .map((item) => item.id)
                            .filter(Boolean) as string[]
                          const groupAllChecked =
                            groupIds.length > 0 && groupIds.every((id) => rolePermissionIds.includes(id))
                          return (
                            <div key={group.group} className="space-y-3">
                              <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2">
                                  <Badge variant="secondary">{group.group}</Badge>
                                  <span className="text-xs text-muted-foreground">
                                    {group.items.length} permissões
                                  </span>
                                </div>
                                {roleScope === "global" && selectedRole ? (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={groupIds.length === 0}
                                    onClick={() => {
                                      setRolePermissionIds((prev) => {
                                        const next = new Set(prev)
                                        if (groupAllChecked) {
                                          for (const id of groupIds) next.delete(id)
                                        } else {
                                          for (const id of groupIds) next.add(id)
                                        }
                                        return Array.from(next)
                                      })
                                    }}
                                  >
                                    {groupAllChecked ? "Limpar" : "Selecionar"}
                                  </Button>
                                ) : null}
                              </div>

                              <div className="space-y-2">
                                {group.items.map((perm) => {
                                  const checked =
                                    roleScope === "global"
                                      ? rolePermissionIds.includes(perm.id ?? "")
                                      : orgPermissionSet.has(perm.key)
                                  const canToggle = roleScope === "global" && !!perm.id
                                  const label = perm.name || perm.action
                                  return (
                                    <div
                                      key={perm.key}
                                      className="flex items-start justify-between gap-3 rounded-md border p-3"
                                    >
                                      <div className="space-y-1">
                                        <div className="text-sm font-medium">{label}</div>
                                        <div className="text-xs text-muted-foreground">{perm.key}</div>
                                        {perm.description && (
                                          <div className="text-xs text-muted-foreground">{perm.description}</div>
                                        )}
                                      </div>
                                      <Switch
                                        checked={checked}
                                        disabled={!canToggle}
                                        onCheckedChange={(nextChecked) => {
                                          if (!perm.id) return
                                          setRolePermissionIds((prev) =>
                                            nextChecked
                                              ? Array.from(new Set([...prev, perm.id!]))
                                              : prev.filter((id) => id !== perm.id)
                                          )
                                        }}
                                      />
                                    </div>
                                  )
                                })}
                              </div>
                            </div>
                          )
                        })
                      )}
                    </div>
                  </ScrollArea>

                  {roleScope === "global" && selectedRole ? (
                    <div className="flex items-center justify-between gap-3">
                      <Button
                        variant="outline"
                        disabled={selectedRole.isSystem}
                        onClick={async () => {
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
                  ) : null}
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
                <div className="p-4 space-y-6">
                  {catalogPermissionGroups.length === 0 ? (
                    <div className="text-sm text-muted-foreground">Nenhuma permissão cadastrada.</div>
                  ) : (
                    catalogPermissionGroups.map((group) => (
                      <div key={group.group} className="space-y-3">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary">{group.group}</Badge>
                            <span className="text-xs text-muted-foreground">
                              {group.items.length} permissões
                            </span>
                          </div>
                        </div>
                        <div className="space-y-2">
                          {group.items.map((p) => (
                            <div key={p.key} className="flex items-start justify-between gap-4 border rounded-md p-3">
                              <div className="space-y-1">
                                <div className="text-sm font-medium">{p.key}</div>
                                <div className="text-xs text-muted-foreground">{p.name}</div>
                                {p.description && (
                                  <div className="text-xs text-muted-foreground">{p.description}</div>
                                )}
                              </div>
                              {p.id ? (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="text-destructive"
                                  onClick={async () => {
                                    try {
                                      await deletePermission(p.id!)
                                      toast.success("Permissão removida")
                                      await refreshAll()
                                    } catch (e: any) {
                                      toast.error(e?.message || "Falha ao remover permissão")
                                    }
                                  }}
                                >
                                  <Trash2 size={16} />
                                </Button>
                              ) : null}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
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
                    {globalRoles.map((r) => (
                      <SelectItem key={r.id} value={r.id}>
                        {getGlobalRoleLabel(r.key)}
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
                                <span className="font-semibold">{getGlobalRoleLabel(m.role.key)}</span>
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
