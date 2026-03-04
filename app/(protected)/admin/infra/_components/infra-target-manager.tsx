"use client"

import React, { useEffect, useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Trash2, Pencil } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  listInfraTargets,
  createInfraTarget,
  updateInfraTarget,
  deleteInfraTarget,
} from "../_actions/infra-target-actions"
import { listInfraProviders } from "../_actions/infra-provider-actions"

type InfraTarget = Awaited<ReturnType<typeof listInfraTargets>>[number]
type InfraProvider = Awaited<ReturnType<typeof listInfraProviders>>[number]

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
}

const emptyForm = {
  name: "",
  slug: "",
  providerId: "",
  description: "",
  region: "",
  cloudAccount: "",
  apiEndpoint: "",
}

export function InfraTargetManager() {
  const [loading, setLoading] = useState(true)
  const [targets, setTargets] = useState<InfraTarget[]>([])
  const [providers, setProviders] = useState<InfraProvider[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({ ...emptyForm })
  const [autoSlug, setAutoSlug] = useState(true)
  const [filterProvider, setFilterProvider] = useState<string>("__all__")

  async function refresh() {
    setLoading(true)
    try {
      const [t, p] = await Promise.all([listInfraTargets(), listInfraProviders()])
      setTargets(t)
      setProviders(p)
    } catch (e: any) {
      toast.error(e?.message || "Falha ao carregar targets")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  function resetForm() {
    setForm({ ...emptyForm })
    setEditingId(null)
    setAutoSlug(true)
  }

  function startEdit(target: InfraTarget) {
    setEditingId(target.id)
    setForm({
      name: target.name,
      slug: target.slug,
      providerId: target.providerId,
      description: target.description || "",
      region: target.region || "",
      cloudAccount: target.cloudAccount || "",
      apiEndpoint: target.apiEndpoint || "",
    })
    setAutoSlug(false)
  }

  async function handleSubmit() {
    if (!form.name || !form.slug || !form.providerId) {
      toast.error("Nome, slug e provider são obrigatórios.")
      return
    }

    try {
      if (editingId) {
        await updateInfraTarget(editingId, {
          name: form.name,
          slug: form.slug,
          providerId: form.providerId,
          description: form.description || undefined,
          region: form.region || undefined,
          cloudAccount: form.cloudAccount || undefined,
          apiEndpoint: form.apiEndpoint || undefined,
        })
        toast.success("Target atualizado")
      } else {
        await createInfraTarget({
          name: form.name,
          slug: form.slug,
          providerId: form.providerId,
          description: form.description || undefined,
          region: form.region || undefined,
          cloudAccount: form.cloudAccount || undefined,
          apiEndpoint: form.apiEndpoint || undefined,
        })
        toast.success("Target criado")
      }
      resetForm()
      await refresh()
    } catch (e: any) {
      toast.error(e?.message || "Falha ao salvar target")
    }
  }

  async function handleToggleActive(target: InfraTarget) {
    try {
      await updateInfraTarget(target.id, { isActive: !target.isActive })
      toast.success(target.isActive ? "Target desativado" : "Target ativado")
      await refresh()
    } catch (e: any) {
      toast.error(e?.message || "Falha ao alterar status")
    }
  }

  async function handleDelete(target: InfraTarget) {
    try {
      await deleteInfraTarget(target.id)
      toast.success("Target removido")
      if (editingId === target.id) resetForm()
      await refresh()
    } catch (e: any) {
      toast.error(e?.message || "Falha ao remover target")
    }
  }

  const filteredTargets =
    filterProvider === "__all__"
      ? targets
      : targets.filter((t) => t.providerId === filterProvider)

  const activeProviders = providers.filter((p) => p.isActive)

  if (loading) {
    return <div className="text-sm text-muted-foreground">Carregando targets...</div>
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle className="text-base">
            {editingId ? "Editar target" : "Novo target"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1">
            <Label>Nome</Label>
            <Input
              placeholder="Ex: OpenShift Corporativo"
              value={form.name}
              onChange={(e) => {
                const name = e.target.value
                setForm((prev) => ({
                  ...prev,
                  name,
                  ...(autoSlug ? { slug: slugify(name) } : {}),
                }))
              }}
            />
          </div>
          <div className="space-y-1">
            <Label>Slug</Label>
            <Input
              placeholder="ex: openshift-corporativo"
              value={form.slug}
              onChange={(e) => {
                setAutoSlug(false)
                setForm((prev) => ({ ...prev, slug: e.target.value.trim() }))
              }}
            />
          </div>
          <div className="space-y-1">
            <Label>Provider</Label>
            <Select
              value={form.providerId}
              onValueChange={(v) => setForm((prev) => ({ ...prev, providerId: v }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o provider" />
              </SelectTrigger>
              <SelectContent>
                {activeProviders.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {activeProviders.length === 0 && (
              <div className="text-xs text-muted-foreground">
                Nenhum provider ativo. Cadastre um provider primeiro.
              </div>
            )}
          </div>
          <div className="space-y-1">
            <Label>Descrição (opcional)</Label>
            <Input
              placeholder="Descrição do target"
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            />
          </div>
          <div className="space-y-1">
            <Label>Região (opcional)</Label>
            <Input
              placeholder="Ex: us-east-1, sa-east-1"
              value={form.region}
              onChange={(e) => setForm((prev) => ({ ...prev, region: e.target.value }))}
            />
          </div>
          <div className="space-y-1">
            <Label>Conta Cloud (opcional)</Label>
            <Input
              placeholder="Conta/subscription/compartment"
              value={form.cloudAccount}
              onChange={(e) => setForm((prev) => ({ ...prev, cloudAccount: e.target.value }))}
            />
          </div>
          <div className="space-y-1">
            <Label>API Endpoint (opcional)</Label>
            <Input
              placeholder="URL do cluster/API server"
              value={form.apiEndpoint}
              onChange={(e) => setForm((prev) => ({ ...prev, apiEndpoint: e.target.value }))}
            />
          </div>
          <div className="flex gap-2">
            <Button
              className="flex-1"
              disabled={!form.name || !form.slug || !form.providerId}
              onClick={handleSubmit}
            >
              {editingId ? "Salvar" : "Criar"}
            </Button>
            {editingId && (
              <Button variant="outline" onClick={resetForm}>
                Cancelar
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <CardTitle className="text-base">Targets cadastrados</CardTitle>
            <Select value={filterProvider} onValueChange={setFilterProvider}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filtrar por provider" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all__">Todos os providers</SelectItem>
                {providers.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[500px] border rounded-md">
            <div className="p-4 space-y-3">
              {filteredTargets.length === 0 ? (
                <div className="text-sm text-muted-foreground">Nenhum target encontrado.</div>
              ) : (
                filteredTargets.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between gap-4 border rounded-md p-3"
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-medium">{t.name}</span>
                        <Badge variant="secondary">{t.provider.name}</Badge>
                        <Badge variant="outline">{t.slug}</Badge>
                        {!t.isActive && <Badge variant="destructive">Inativo</Badge>}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                        {t.region && <span>Região: {t.region}</span>}
                        {t.cloudAccount && <span>Conta: {t.cloudAccount}</span>}
                        <span>{t._count.applicationEnvironments} ambiente(s)</span>
                      </div>
                      {t.description && (
                        <div className="text-xs text-muted-foreground">{t.description}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <Switch
                        checked={t.isActive}
                        onCheckedChange={() => handleToggleActive(t)}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => startEdit(t)}
                      >
                        <Pencil size={16} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive"
                        onClick={() => handleDelete(t)}
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}
