"use client"

import React, { useState, useEffect } from "react"
import { ArrowLeft, Pencil, Trash2, Loader2, ExternalLink, Box, Users, Info, Settings, Globe, Lock, Check, X, Plus, MoreVertical } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MultiSelectAcronyms } from "./multi-select-acronyms"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Visibility } from "@prisma/client"
import { deleteProject, updateProject, ProjectInputData } from "../_actions/project-actions"
import { cn } from "@/lib/utils"
import { ApplicationForm } from "../../applications/_components/application-form"
import { listApplicationsByAcronyms, associateApplicationToProject, disassociateApplicationFromProject } from "../../applications/_actions/application-actions"

interface Project {
  id: string
  name: string
  slug: string
  description: string | null
  visibility: Visibility
  status: string | null
  repoUrl: string | null
  repoProvider: string | null
  infra: any
  acronyms: {
    id: string
    code: string
    name: string
  }[]
  members: {
    id: string
    role: string
    user: {
      id: string
      name: string
      email: string
      image: string | null
    }
  }[]
  applications: {
    id: string
    name: string
    slug: string
    visibility: Visibility
    acronym?: {
      id: string
      code: string
    } | null
  }[]
}

interface ProjectDetailViewProps {
  project: Project
  isAdmin: boolean
  acronyms?: { id: string; code: string; name: string }[]
  initialIsEditing?: boolean
}

export function ProjectDetailView({ project: initialProject, isAdmin, acronyms = [], initialIsEditing = false }: ProjectDetailViewProps) {
  const router = useRouter()
  const [project, setProject] = useState<Project>(initialProject)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isEditing, setIsEditing] = useState(initialIsEditing)
  const [isLoading, setIsLoading] = useState(false)
  const [appDialogOpen, setAppDialogOpen] = useState(false)
  const [assocDialogOpen, setAssocDialogOpen] = useState(false)
  const [assocAcronymId, setAssocAcronymId] = useState(initialProject.acronyms[0]?.id || "")
  const [assocQuery, setAssocQuery] = useState("")
  const [assocApps, setAssocApps] = useState<any[]>([])
  const [assocLoading, setAssocLoading] = useState(false)
  const [selectedAppIds, setSelectedAppIds] = useState<string[]>([])
  const [isAssociating, setIsAssociating] = useState(false)
  const [isDisassociating, setIsDisassociating] = useState<string | null>(null)
  const [appsQuery, setAppsQuery] = useState("")

  useEffect(() => {
    async function load() {
      if (!assocDialogOpen) return
      try {
        setAssocLoading(true)
        const data = await listApplicationsByAcronyms({
          acronymIds: assocAcronymId ? [assocAcronymId] : project.acronyms.map((a) => a.id),
          excludeProjectId: project.id,
          query: assocQuery,
        })
        setAssocApps(data as any)
      } catch (e: any) {
        toast.error(e?.message || "Falha ao carregar aplicações")
      } finally {
        setAssocLoading(false)
      }
    }
    load()
  }, [assocDialogOpen, assocAcronymId, assocQuery, project.id])
  
  const [formData, setFormData] = useState<ProjectInputData>({
    name: initialProject.name,
    slug: initialProject.slug,
    description: initialProject.description || "",
    acronymIds: initialProject.acronyms.map(a => a.id),
    visibility: initialProject.visibility,
    status: initialProject.status || "Ativo",
    repoUrl: initialProject.repoUrl || "",
    repoProvider: initialProject.repoProvider || "",
    infra: initialProject.infra,
  })

  const handleDisassociate = async (appId: string) => {
    if (!confirm("Tem certeza que deseja desassociar esta aplicação deste projeto? Ela continuará existindo no catálogo, mas não pertencerá mais a este projeto.")) return

    try {
      setIsDisassociating(appId)
      await disassociateApplicationFromProject({
        applicationId: appId,
        projectId: project.id
      })
      toast.success("Aplicação desassociada com sucesso")
      
      // Update local state
      setProject(prev => ({
        ...prev,
        applications: prev.applications.filter(a => a.id !== appId)
      }))
      router.refresh()
    } catch (e: any) {
      toast.error(e?.message || "Falha ao desassociar aplicação")
    } finally {
      setIsDisassociating(null)
    }
  }

  const handleDelete = async () => {
    if (!confirm("Tem certeza que deseja excluir este projeto? Esta ação não pode ser desfeita.")) return
    
    setIsDeleting(true)
    try {
      await deleteProject(project.id)
      toast.success("Projeto excluído com sucesso")
      router.push("/projects")
    } catch (error: any) {
      toast.error(error.message || "Erro ao excluir projeto")
    } finally {
      setIsDeleting(false)
    }
  }

  const handleEditToggle = () => {
    if (isEditing) {
      // Se estiver cancelando, volta para a página do projeto se veio da URL de edit
      if (initialIsEditing) {
        router.push(`/projects/${project.slug}`)
        return
      }
      // Se for apenas toggle local, reseta o form
      setFormData({
        name: project.name,
        slug: project.slug,
        description: project.description || "",
        acronymIds: project.acronyms.map(a => a.id),
        visibility: project.visibility,
        status: project.status || "Ativo",
        repoUrl: project.repoUrl || "",
        repoProvider: project.repoProvider || "",
        infra: project.infra,
      })
    } else {
      // Se estiver habilitando a edição, navega para a URL de edit para manter consistência
      router.push(`/projects/${project.slug}/edit`)
      return
    }
    setIsEditing(!isEditing)
  }

  const handleSave = async () => {
    setIsLoading(true)
    try {
      const updated = await updateProject(project.id, formData)
      setProject(updated as any)
      setIsEditing(false)
      toast.success("Projeto atualizado com sucesso!")
      
      // Se o slug ou a sigla mudaram, pode ser necessário redirecionar, 
      // mas como usamos o ID na URL, não é estritamente necessário agora.
      // No entanto, vamos voltar para a visualização
      router.push(`/projects/${project.id}`)
      router.refresh()
    } catch (error: any) {
      toast.error(error.message || "Erro ao salvar projeto")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <Link 
          href="/projects" 
          className="flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors w-fit"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Voltar para o Catálogo
        </Link>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-primary/10 p-3 rounded-lg">
              <Box className="h-8 w-8 text-primary" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-3xl font-bold tracking-tight">
                  {isEditing ? (
                    <Input 
                      value={formData.name} 
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="text-2xl font-bold h-auto py-1 px-2 min-w-[300px]"
                    />
                  ) : project.name}
                </h1>
                {!isEditing && (
                  <>
                    <Badge variant={project.visibility === 'PRIVATE' ? 'destructive' : 'secondary'}>
                      {project.visibility === 'PRIVATE' ? <Lock className="mr-1 h-3 w-3" /> : <Globe className="mr-1 h-3 w-3" />}
                      {project.visibility}
                    </Badge>
                    <Badge 
                      variant={
                        project.status === "Ativo" ? "default" : 
                        project.status === "Inativo" ? "destructive" : 
                        "secondary"
                      }
                      className={cn(
                        "text-[10px]",
                        project.status === "Ativo" && "bg-emerald-500 hover:bg-emerald-600",
                        project.status === "Em Implantação" && "bg-blue-500 hover:bg-blue-600 text-white",
                        project.status === "Suspenso" && "bg-amber-500 hover:bg-amber-600 text-white",
                        project.status === "Descontinuado" && "bg-slate-500 hover:bg-slate-600 text-white"
                      )}
                    >
                      {project.status || 'Ativo'}
                    </Badge>
                  </>
                )}
              </div>
              <p className="text-muted-foreground flex items-center gap-1">
                {project.acronyms.length > 0 ? (
                  project.acronyms.map((a, i) => (
                    <React.Fragment key={a.id}>
                      <span className="font-semibold">{a.code}</span>
                      {i < project.acronyms.length - 1 && <span>&bull;</span>}
                    </React.Fragment>
                  ))
                ) : (
                  <span className="italic">Sem sigla</span>
                )}
                <span className="mx-1 text-muted-foreground/50">|</span>
                <span>{project.slug}</span>
              </p>
            </div>
          </div>
          
          {isAdmin && (
            <div className="flex items-center gap-2">
              {isEditing ? (
                <>
                  <Button variant="outline" size="sm" onClick={handleEditToggle} disabled={isLoading}>
                    <X className="mr-2 h-4 w-4" /> Cancelar
                  </Button>
                  <Button size="sm" onClick={handleSave} disabled={isLoading}>
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
                    Salvar
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" size="sm" onClick={handleEditToggle}>
                    <Pencil className="mr-2 h-4 w-4" /> Editar
                  </Button>
                  <Button 
                    variant="destructive" 
                    size="sm" 
                    onClick={handleDelete}
                    disabled={isDeleting}
                  >
                    {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
                    Excluir
                  </Button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="applications">Aplicações ({project.applications.length})</TabsTrigger>
          <TabsTrigger value="members" disabled={isEditing}>Membros ({project.members.length})</TabsTrigger>
          <TabsTrigger value="infra" disabled={isEditing}>Infraestrutura</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Info className="h-5 w-5 text-primary" />
                  Sobre o Projeto
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-muted-foreground uppercase text-[10px] font-bold tracking-wider">Nome do Projeto</Label>
                    {isEditing ? (
                      <Input 
                        value={formData.name} 
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Ex: Sistema de Gestão"
                      />
                    ) : (
                      <div className="text-sm font-medium">{project.name}</div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label className="text-muted-foreground uppercase text-[10px] font-bold tracking-wider">Slug</Label>
                    {isEditing ? (
                      <Input 
                        value={formData.slug} 
                        onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                        placeholder="ex-sistema-gestao"
                      />
                    ) : (
                      <div className="text-sm font-medium">{project.slug}</div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="space-y-2">
                    <Label className="text-muted-foreground uppercase text-[10px] font-bold tracking-wider">Siglas Associadas</Label>
                    {isEditing ? (
                      <MultiSelectAcronyms
                        acronyms={acronyms}
                        selectedIds={formData.acronymIds}
                        onSelect={(next) => setFormData({ ...formData, acronymIds: next })}
                      />
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {project.acronyms.length > 0 ? (
                          project.acronyms.map((acronym) => (
                            <Link key={acronym.id} href={`/acronym?edit=${acronym.code}`} className="font-semibold text-primary hover:underline bg-primary/5 px-2 py-0.5 rounded text-xs">
                              {acronym.code}
                            </Link>
                          ))
                        ) : (
                          <span className="text-xs text-muted-foreground italic">Nenhuma sigla associada</span>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label className="text-muted-foreground uppercase text-[10px] font-bold tracking-wider">Visibilidade</Label>
                    {isEditing ? (
                      <Select 
                        value={formData.visibility} 
                        onValueChange={(value: Visibility) => setFormData({ ...formData, visibility: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione a visibilidade" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="INTERNAL">INTERNAL</SelectItem>
                          <SelectItem value="PRIVATE">PRIVATE</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <div className="flex items-center gap-1">
                        <Badge variant={project.visibility === 'PRIVATE' ? 'destructive' : 'secondary'} className="text-[10px]">
                          {project.visibility === 'PRIVATE' ? <Lock className="mr-1 h-3 w-3" /> : <Globe className="mr-1 h-3 w-3" />}
                          {project.visibility}
                        </Badge>
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label className="text-muted-foreground uppercase text-[10px] font-bold tracking-wider">Status</Label>
                    {isEditing ? (
                      <Select 
                        value={formData.status} 
                        onValueChange={(value: string) => setFormData({ ...formData, status: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Ativo">Ativo</SelectItem>
                          <SelectItem value="Inativo">Inativo</SelectItem>
                          <SelectItem value="Em Implantação">Em Implantação</SelectItem>
                          <SelectItem value="Descontinuado">Descontinuado</SelectItem>
                          <SelectItem value="Suspenso">Suspenso</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <div className="flex items-center gap-1">
                        <Badge 
                          variant={
                            project.status === "Ativo" ? "default" : 
                            project.status === "Inativo" ? "destructive" : 
                            "secondary"
                          }
                          className={cn(
                            "text-[10px]",
                            project.status === "Ativo" && "bg-emerald-500 hover:bg-emerald-600",
                            project.status === "Em Implantação" && "bg-blue-500 hover:bg-blue-600 text-white",
                            project.status === "Suspenso" && "bg-amber-500 hover:bg-amber-600 text-white",
                            project.status === "Descontinuado" && "bg-slate-500 hover:bg-slate-600 text-white"
                          )}
                        >
                          {project.status || 'Ativo'}
                        </Badge>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t">
                  <Label className="text-muted-foreground uppercase text-[10px] font-bold tracking-wider">Descrição</Label>
                  {isEditing ? (
                    <Textarea 
                      value={formData.description || ""} 
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Descrição detalhada do projeto"
                      className="min-h-[100px]"
                    />
                  ) : (
                    <p className="text-sm leading-relaxed">
                      {project.description || "Nenhuma descrição fornecida."}
                    </p>
                  )}
                </div>
                
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Settings className="h-4 w-4" />
                  Atalhos Rápidos
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start" asChild>
                   <Link href={`/applications?projectId=${project.slug}`}>
                      <Box className="mr-2 h-4 w-4" /> Ver Aplicações
                   </Link>
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={() => setAppDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" /> Nova Aplicação
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="applications" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Aplicações Vinculadas</CardTitle>
                <CardDescription>Aplicações que pertencem a este projeto.</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  value={appsQuery}
                  onChange={(e) => setAppsQuery(e.target.value)}
                  placeholder="Buscar por nome, slug ou sigla"
                  className="h-8 w-[220px]"
                />
                {isAdmin && (
                  <>
                    <Button size="sm" variant="outline" onClick={() => setAssocDialogOpen(true)}>
                      Associar Aplicação
                    </Button>
                    <Button size="sm" onClick={() => setAppDialogOpen(true)}>
                      <Plus className="mr-2 h-4 w-4" /> Nova Aplicação
                    </Button>
                  </>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {project.applications.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground italic">
                  Nenhuma aplicação vinculada a este projeto.
                </div>
              ) : (
                (() => {
                  const filtered = [...project.applications]
                    .filter((app) => {
                      const q = appsQuery.trim().toLowerCase()
                      if (!q) return true
                      const name = app.name.toLowerCase()
                      const slug = app.slug.toLowerCase()
                      const code = (app.acronym?.code || "").toLowerCase()
                      return name.includes(q) || slug.includes(q) || code.includes(q)
                    })
                    .sort((a, b) => {
                      const codeA = a.acronym?.code || ""
                      const codeB = b.acronym?.code || ""
                      if (codeA !== codeB) {
                        return codeA.localeCompare(codeB)
                      }
                      return a.name.localeCompare(b.name)
                    })
                  if (filtered.length === 0) {
                    return (
                      <div className="text-center py-8 text-muted-foreground italic">
                        Nenhuma aplicação encontrada para o filtro.
                      </div>
                    )
                  }
                  return (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filtered.map(app => (
                        <Card key={app.id} className="relative hover:border-primary/50 transition-colors h-full">
                          <CardHeader className="p-4">
                            <div className="absolute top-2 right-2 flex items-center gap-2">
                              <Badge variant="secondary" className="text-[10px]">{app.visibility}</Badge>
                              {isAdmin && (
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                      <MoreVertical className="h-4 w-4" />
                                      <span className="sr-only">Ações da aplicação</span>
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem asChild>
                                      <Link href={`/applications/${app.slug}/edit`}>
                                        Editar
                                      </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={() => {
                                        if (!(isDisassociating === app.id)) {
                                          handleDisassociate(app.id)
                                        }
                                      }}
                                      className="text-destructive focus:text-destructive"
                                      disabled={isDisassociating === app.id}
                                    >
                                      {isDisassociating === app.id ? "Desassociando..." : "Desassociar"}
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              )}
                            </div>
                            <div className="flex items-start justify-between">
                              <div className="flex flex-col gap-1 overflow-hidden">
                                <Link href={`/applications/${app.slug}`} className="text-base font-semibold hover:underline truncate">
                                  {app.name}
                                </Link>
                                {app.acronym && (
                                  <div className="text-[10px] font-bold text-muted-foreground bg-muted w-fit px-1.5 py-0.5 rounded">
                                    {app.acronym.code}
                                  </div>
                                )}
                              </div>
                            </div>
                            <CardDescription className="text-xs truncate">{app.slug}</CardDescription>
                          </CardHeader>
                        </Card>
                      ))}
                    </div>
                  )
                })()
              )}
            </CardContent>
          </Card>

          {isAdmin && (
            <>
            <Dialog open={appDialogOpen} onOpenChange={setAppDialogOpen}>
              <DialogContent className="max-w-5xl p-0">
                <DialogHeader className="px-6 pt-6">
                  <DialogTitle>Nova Aplicação</DialogTitle>
                  <DialogDescription>
                    Crie uma nova aplicação vinculada a este projeto. Selecione uma sigla dentre as associadas ao projeto.
                  </DialogDescription>
                </DialogHeader>
                <div className="max-h-[80vh] overflow-y-auto px-6 pb-6">
                  <ApplicationForm
                    fixedProjectId={project.id}
                    fixedAcronyms={project.acronyms}
                    onSuccess={() => {
                      setAppDialogOpen(false)
                      router.refresh()
                    }}
                    onCancel={() => setAppDialogOpen(false)}
                  />
                </div>
              </DialogContent>
            </Dialog>

            <Dialog open={assocDialogOpen} onOpenChange={(open) => {
              setAssocDialogOpen(open)
              if (!open) {
                setAssocQuery("")
                setSelectedAppIds([])
              }
            }}>
              <DialogContent className="max-w-4xl">
                <DialogHeader>
                  <DialogTitle>Associar Aplicação existente</DialogTitle>
                  <DialogDescription>
                    Liste e associe aplicações que pertencem às siglas deste projeto. A aplicação será movida para este projeto.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="md:col-span-1 space-y-1">
                      <Label>Sigla</Label>
                      <Select value={assocAcronymId} onValueChange={(v) => setAssocAcronymId(v)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione a sigla" />
                        </SelectTrigger>
                        <SelectContent>
                          {project.acronyms.map((ac) => (
                            <SelectItem key={ac.id} value={ac.id}>
                              {ac.code} - {ac.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="md:col-span-2 space-y-1">
                      <Label>Buscar</Label>
                      <Input
                        value={assocQuery}
                        onChange={(e) => setAssocQuery(e.target.value)}
                        placeholder="Nome ou slug da aplicação"
                      />
                    </div>
                  </div>

                  <div className="border rounded-md">
                    <div className="flex items-center justify-between px-3 py-2 border-b bg-muted/50">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                          checked={assocApps.length > 0 && selectedAppIds.length === assocApps.length}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedAppIds(assocApps.map(a => a.id))
                            } else {
                              setSelectedAppIds([])
                            }
                          }}
                        />
                        <span className="text-sm font-medium">Aplicações encontradas</span>
                      </div>
                      {assocLoading && <span className="text-xs text-muted-foreground">carregando...</span>}
                    </div>
                    <div className="max-h-[50vh] overflow-y-auto divide-y">
                      {assocApps.length === 0 ? (
                        <div className="text-sm text-muted-foreground italic p-4">Nenhuma aplicação encontrada</div>
                      ) : (
                        assocApps.map((app) => (
                          <div key={app.id} className="flex items-center justify-between gap-4 p-3">
                            <div className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                                checked={selectedAppIds.includes(app.id)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedAppIds((prev) => [...prev, app.id])
                                  } else {
                                    setSelectedAppIds((prev) => prev.filter((id) => id !== app.id))
                                  }
                                }}
                              />
                              <div>
                                <div className="font-medium text-sm">{app.name}</div>
                                <div className="text-xs text-muted-foreground">{app.slug}</div>
                                {app.projects && app.projects.length > 0 && (
                                  <div className="text-[11px] text-muted-foreground">Projetos: {app.projects.map((p: any) => p.name).join(", ")}</div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t">
                    <Button variant="outline" onClick={() => setAssocDialogOpen(false)}>
                      Cancelar
                    </Button>
                    <Button
                      disabled={selectedAppIds.length === 0 || isAssociating}
                      onClick={async () => {
                        if (!assocAcronymId) {
                          toast.error("Selecione uma sigla para associar")
                          return
                        }
                        try {
                          setIsAssociating(true)
                          const total = selectedAppIds.length
                          let successCount = 0
                          
                          for (const appId of selectedAppIds) {
                            try {
                              await associateApplicationToProject({
                                applicationId: appId,
                                projectId: project.id,
                              })
                              successCount++
                            } catch (err: any) {
                              const appName = assocApps.find(a => a.id === appId)?.name || appId
                              toast.error(`Falha ao associar ${appName}: ${err.message}`)
                            }
                          }
                          
                          if (successCount > 0) {
                            toast.success(`${successCount} aplicação(ões) associada(s) com sucesso`)
                            setAssocApps((prev) => prev.filter((x) => !selectedAppIds.includes(x.id)))
                            setSelectedAppIds([])
                            router.refresh()
                            if (successCount === total) {
                              setAssocDialogOpen(false)
                            }
                          }
                        } catch (e: any) {
                          toast.error(e?.message || "Falha ao associar aplicações")
                        } finally {
                          setIsAssociating(false)
                        }
                      }}
                    >
                      {isAssociating ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Associando...
                        </>
                      ) : (
                        `Associar ${selectedAppIds.length > 0 ? `(${selectedAppIds.length})` : ""}`
                      )}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            </>
          )}
        </TabsContent>

        <TabsContent value="members" className="space-y-4">
          {(() => {
            const itMembers = project.members.filter(m => m.role === "IT_RESPONSIBLE")
            const bizMembers = project.members.filter(m => m.role === "BUSINESS_RESPONSIBLE")
            return (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Users className="h-5 w-5" />
                      Responsáveis de TI
                    </CardTitle>
                    <CardDescription>Responsáveis da área de Tecnologia da Informação.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {itMembers.length === 0 ? (
                      <div className="text-center py-6 text-muted-foreground italic text-sm">
                        Nenhum responsável de TI cadastrado.
                      </div>
                    ) : (
                      <div className="divide-y">
                        {itMembers.map(member => (
                          <div key={member.id} className="flex items-center gap-3 py-3">
                            <div className="h-9 w-9 rounded-full bg-muted flex items-center justify-center font-bold text-muted-foreground text-xs">
                              {member.user.name.substring(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <p className="text-sm font-medium">{member.user.name}</p>
                              <p className="text-xs text-muted-foreground">{member.user.email}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Users className="h-5 w-5" />
                      Responsáveis de Negócio
                    </CardTitle>
                    <CardDescription>Responsáveis da área de Negócios.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {bizMembers.length === 0 ? (
                      <div className="text-center py-6 text-muted-foreground italic text-sm">
                        Nenhum responsável de negócio cadastrado.
                      </div>
                    ) : (
                      <div className="divide-y">
                        {bizMembers.map(member => (
                          <div key={member.id} className="flex items-center gap-3 py-3">
                            <div className="h-9 w-9 rounded-full bg-muted flex items-center justify-center font-bold text-muted-foreground text-xs">
                              {member.user.name.substring(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <p className="text-sm font-medium">{member.user.name}</p>
                              <p className="text-xs text-muted-foreground">{member.user.email}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )
          })()}
        </TabsContent>

        <TabsContent value="infra" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Configurações de Infraestrutura</CardTitle>
            </CardHeader>
            <CardContent>
              {project.infra ? (
                <pre className="p-4 bg-muted rounded-lg overflow-auto text-xs">
                  {JSON.stringify(project.infra, null, 2)}
                </pre>
              ) : (
                <div className="text-center py-8 text-muted-foreground italic">
                  Nenhuma configuração de infraestrutura definida.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

