"use client"

import React, { useState } from "react"
import { ArrowLeft, Pencil, Trash2, Loader2, ExternalLink, Box, Users, Info, Settings, Globe, Lock, Check, X, Plus } from "lucide-react"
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
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Visibility } from "@prisma/client"
import { deleteProject, updateProject, ProjectInputData } from "../_actions/project-actions"
import { cn } from "@/lib/utils"

interface Project {
  id: string
  name: string
  slug: string
  description: string | null
  visibility: Visibility
  acronymId: string
  repoUrl: string | null
  repoProvider: string | null
  infra: any
  acronym: {
    id: string
    code: string
    name: string
  }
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
  
  const [formData, setFormData] = useState<ProjectInputData>({
    name: initialProject.name,
    slug: initialProject.slug,
    description: initialProject.description || "",
    acronymId: initialProject.acronymId,
    visibility: initialProject.visibility,
    repoUrl: initialProject.repoUrl || "",
    repoProvider: initialProject.repoProvider || "",
    infra: initialProject.infra,
  })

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
        router.push(`/projects/${project.id}`)
        return
      }
      // Se for apenas toggle local, reseta o form
      setFormData({
        name: project.name,
        slug: project.slug,
        description: project.description || "",
        acronymId: project.acronymId,
        visibility: project.visibility,
        repoUrl: project.repoUrl || "",
        repoProvider: project.repoProvider || "",
        infra: project.infra,
      })
    } else {
      // Se estiver habilitando a edição, navega para a URL de edit para manter consistência
      router.push(`/projects/${project.id}/edit`)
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
                  <Badge variant={project.visibility === 'PRIVATE' ? 'destructive' : 'secondary'}>
                    {project.visibility === 'PRIVATE' ? <Lock className="mr-1 h-3 w-3" /> : <Globe className="mr-1 h-3 w-3" />}
                    {project.visibility}
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground">
                {project.acronym.code} &bull; {project.slug}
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
          <TabsTrigger value="applications" disabled={isEditing}>Aplicações ({project.applications.length})</TabsTrigger>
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
                    <Label className="text-muted-foreground uppercase text-[10px] font-bold tracking-wider">Sigla Associada</Label>
                    {isEditing ? (
                      <Select 
                        value={formData.acronymId} 
                        onValueChange={(value) => setFormData({ ...formData, acronymId: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione uma sigla" />
                        </SelectTrigger>
                        <SelectContent>
                          {acronyms.map((ac) => (
                            <SelectItem key={ac.id} value={ac.id}>
                              {ac.code} - {ac.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <div className="text-sm">
                        <Link href={`/acronym/${project.acronym.code}`} className="font-semibold text-primary hover:underline">
                          {project.acronym.code} - {project.acronym.name}
                        </Link>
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
                </div>

                <div className="space-y-2 pt-2 border-t">
                  <Label className="text-muted-foreground uppercase text-[10px] font-bold tracking-wider">Descrição</Label>
                  {isEditing ? (
                    <Textarea 
                      value={formData.description || ""} 
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Descrição breve do projeto"
                      className="min-h-[100px]"
                    />
                  ) : (
                    <p className="text-sm leading-relaxed">
                      {project.description || "Nenhuma descrição fornecida."}
                    </p>
                  )}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
                  <div className="space-y-2">
                    <Label className="text-muted-foreground uppercase text-[10px] font-bold tracking-wider">Provedor Git</Label>
                    {isEditing ? (
                      <Input 
                        value={formData.repoProvider || ""} 
                        onChange={(e) => setFormData({ ...formData, repoProvider: e.target.value })}
                        placeholder="GitHub, GitLab, etc"
                      />
                    ) : (
                      <div className="text-sm font-medium">{project.repoProvider || "Não informado"}</div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label className="text-muted-foreground uppercase text-[10px] font-bold tracking-wider">URL do Repositório</Label>
                    {isEditing ? (
                      <Input 
                        value={formData.repoUrl || ""} 
                        onChange={(e) => setFormData({ ...formData, repoUrl: e.target.value })}
                        placeholder="https://..."
                      />
                    ) : (
                      project.repoUrl ? (
                        <a 
                          href={project.repoUrl} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="flex items-center text-sm font-semibold text-primary hover:underline"
                        >
                          Link do Repositório <ExternalLink className="ml-1 h-3 w-3" />
                        </a>
                      ) : (
                        <span className="text-sm text-muted-foreground italic">Não informado</span>
                      )
                    )}
                  </div>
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
                   <Link href={`/applications?projectId=${project.id}`}>
                      <Box className="mr-2 h-4 w-4" /> Ver Aplicações
                   </Link>
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Plus className="mr-2 h-4 w-4" /> Nova Aplicação
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="applications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Aplicações Vinculadas</CardTitle>
              <CardDescription>Aplicações que pertencem a este projeto.</CardDescription>
            </CardHeader>
            <CardContent>
              {project.applications.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground italic">
                  Nenhuma aplicação vinculada a este projeto.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {project.applications.map(app => (
                    <Link key={app.id} href={`/applications/${app.id}`}>
                      <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
                        <CardHeader className="p-4">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-base">{app.name}</CardTitle>
                            <Badge variant="secondary" className="text-[10px]">{app.visibility}</Badge>
                          </div>
                          <CardDescription className="text-xs truncate">{app.slug}</CardDescription>
                        </CardHeader>
                      </Card>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="members" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Equipe do Projeto
              </CardTitle>
              <CardDescription>Usuários com acesso direto a este projeto.</CardDescription>
            </CardHeader>
            <CardContent>
              {project.members.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground italic">
                  Nenhum membro específico cadastrado para este projeto.
                </div>
              ) : (
                <div className="divide-y">
                  {project.members.map(member => (
                    <div key={member.id} className="flex items-center justify-between py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-muted flex items-center justify-center font-bold text-muted-foreground">
                          {member.user.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{member.user.name}</p>
                          <p className="text-xs text-muted-foreground">{member.user.email}</p>
                        </div>
                      </div>
                      <Badge variant="outline">{member.role}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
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

