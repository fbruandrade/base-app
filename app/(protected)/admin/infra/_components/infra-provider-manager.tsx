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
import { Trash2, Pencil, Plus } from "lucide-react"
import {
  listInfraProviders,
  createInfraProvider,
  updateInfraProvider,
  deleteInfraProvider,
} from "../_actions/infra-provider-actions"

type InfraProvider = Awaited<ReturnType<typeof listInfraProviders>>[number]

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
}

export function InfraProviderManager() {
  const [loading, setLoading] = useState(true)
  const [providers, setProviders] = useState<InfraProvider[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({ name: "", slug: "", icon: "", description: "" })
  const [autoSlug, setAutoSlug] = useState(true)

  async function refresh() {
    setLoading(true)
    try {
      const data = await listInfraProviders()
      setProviders(data)
    } catch (e: any) {
      toast.error(e?.message || "Falha ao carregar providers")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  function resetForm() {
    setForm({ name: "", slug: "", icon: "", description: "" })
    setEditingId(null)
    setAutoSlug(true)
  }

  function startEdit(provider: InfraProvider) {
    setEditingId(provider.id)
    setForm({
      name: provider.name,
      slug: provider.slug,
      icon: provider.icon || "",
      description: provider.description || "",
    })
    setAutoSlug(false)
  }

  async function handleSubmit() {
    if (!form.name || !form.slug) {
      toast.error("Nome e slug são obrigatórios.")
      return
    }

    try {
      if (editingId) {
        await updateInfraProvider(editingId, {
          name: form.name,
          slug: form.slug,
          icon: form.icon || undefined,
          description: form.description || undefined,
        })
        toast.success("Provider atualizado")
      } else {
        await createInfraProvider({
          name: form.name,
          slug: form.slug,
          icon: form.icon || undefined,
          description: form.description || undefined,
        })
        toast.success("Provider criado")
      }
      resetForm()
      await refresh()
    } catch (e: any) {
      toast.error(e?.message || "Falha ao salvar provider")
    }
  }

  async function handleToggleActive(provider: InfraProvider) {
    try {
      await updateInfraProvider(provider.id, { isActive: !provider.isActive })
      toast.success(provider.isActive ? "Provider desativado" : "Provider ativado")
      await refresh()
    } catch (e: any) {
      toast.error(e?.message || "Falha ao alterar status")
    }
  }

  async function handleDelete(provider: InfraProvider) {
    try {
      await deleteInfraProvider(provider.id)
      toast.success("Provider removido")
      if (editingId === provider.id) resetForm()
      await refresh()
    } catch (e: any) {
      toast.error(e?.message || "Falha ao remover provider")
    }
  }

  if (loading) {
    return <div className="text-sm text-muted-foreground">Carregando providers...</div>
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle className="text-base">
            {editingId ? "Editar provider" : "Novo provider"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1">
            <Label>Nome</Label>
            <Input
              placeholder="Ex: OpenShift, EKS, AKS"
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
              placeholder="ex: openshift"
              value={form.slug}
              onChange={(e) => {
                setAutoSlug(false)
                setForm((prev) => ({ ...prev, slug: e.target.value.trim() }))
              }}
            />
          </div>
          <div className="space-y-1">
            <Label>Ícone (opcional)</Label>
            <Input
              placeholder="URL ou identificador"
              value={form.icon}
              onChange={(e) => setForm((prev) => ({ ...prev, icon: e.target.value }))}
            />
          </div>
          <div className="space-y-1">
            <Label>Descrição (opcional)</Label>
            <Input
              placeholder="Descrição do provider"
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            />
          </div>
          <div className="flex gap-2">
            <Button
              className="flex-1"
              disabled={!form.name || !form.slug}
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
          <CardTitle className="text-base">Providers cadastrados</CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-96 border rounded-md">
            <div className="p-4 space-y-3">
              {providers.length === 0 ? (
                <div className="text-sm text-muted-foreground">Nenhum provider cadastrado.</div>
              ) : (
                providers.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-4 border rounded-md p-3"
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{p.name}</span>
                        <Badge variant="outline">{p.slug}</Badge>
                        {!p.isActive && <Badge variant="destructive">Inativo</Badge>}
                      </div>
                      {p.description && (
                        <div className="text-xs text-muted-foreground">{p.description}</div>
                      )}
                      <div className="text-xs text-muted-foreground">
                        {p._count.targets} target(s)
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Switch
                        checked={p.isActive}
                        onCheckedChange={() => handleToggleActive(p)}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => startEdit(p)}
                      >
                        <Pencil size={16} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive"
                        onClick={() => handleDelete(p)}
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
