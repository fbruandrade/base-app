"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"
import { Visibility } from "@prisma/client"
import { createProject, ProjectInputData } from "../_actions/project-actions"

interface ProjectFormProps {
  acronyms: { id: string; code: string; name: string }[]
}

export function ProjectForm({ acronyms }: ProjectFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    
    const formData = new FormData(e.currentTarget)
    const data: ProjectInputData = {
      name: formData.get("name") as string,
      slug: formData.get("slug") as string,
      description: formData.get("description") as string,
      acronymId: formData.get("acronymId") as string,
      visibility: formData.get("visibility") as Visibility,
      repoUrl: formData.get("repoUrl") as string,
      repoProvider: formData.get("repoProvider") as string,
    }

    try {
      await createProject(data)
      toast.success("Projeto criado com sucesso")
      
      router.push("/projects")
      router.refresh()
    } catch (error: any) {
      toast.error(error.message || "Erro ao criar projeto")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 py-4">
        <div className="grid gap-2">
          <Label htmlFor="name">Nome do Projeto</Label>
          <Input
            id="name"
            name="name"
            placeholder="Ex: Sistema de Gestão"
            required
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="slug">Slug</Label>
          <Input
            id="slug"
            name="slug"
            placeholder="ex-sistema-gestao"
            required
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="acronymId">Sigla Associada</Label>
          <Select name="acronymId" required>
            <SelectTrigger>
              <SelectValue placeholder="Selecione uma sigla" />
            </SelectTrigger>
            <SelectContent>
              {acronyms.map((acronym) => (
                <SelectItem key={acronym.id} value={acronym.id}>
                  {acronym.code} - {acronym.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="visibility">Visibilidade</Label>
          <Select name="visibility" defaultValue="INTERNAL">
            <SelectTrigger>
              <SelectValue placeholder="Selecione a visibilidade" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="INTERNAL">INTERNAL</SelectItem>
              <SelectItem value="PRIVATE">PRIVATE</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="description">Descrição</Label>
          <Textarea
            id="description"
            name="description"
            placeholder="Descrição breve do projeto"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="repoProvider">Provedor Git</Label>
            <Input
              id="repoProvider"
              name="repoProvider"
              placeholder="GitHub, GitLab, etc"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="repoUrl">URL do Repositório</Label>
            <Input
              id="repoUrl"
              name="repoUrl"
              placeholder="https://..."
            />
          </div>
        </div>
      </div>
      <div className="flex justify-end gap-4">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Criar Projeto
        </Button>
      </div>
    </form>
  )
}
