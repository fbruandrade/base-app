"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Loader2, Globe, Lock, Info, Code } from "lucide-react"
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
import { Checkbox } from "@/components/ui/checkbox"
import { toast } from "sonner"
import { Visibility } from "@prisma/client"
import { createProject, ProjectInputData } from "../_actions/project-actions"
import { slugify } from "@/lib/slug"
import { cn } from "@/lib/utils"
import { MultiSelectAcronyms } from "./multi-select-acronyms"

interface ProjectFormProps {
  acronyms: { id: string; code: string; name: string }[]
}

export function ProjectForm({ acronyms }: ProjectFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [name, setName] = useState("")
  const [slug, setSlug] = useState("")
  const [isAutoSlug, setIsAutoSlug] = useState(true)
  const [selectedAcronymIds, setSelectedAcronymIds] = useState<string[]>([])

  useEffect(() => {
    if (isAutoSlug && name) {
      setSlug(slugify(name))
    }
  }, [name, isAutoSlug])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    
    if (selectedAcronymIds.length === 0) {
      toast.error("Selecione pelo menos uma sigla")
      return
    }

    setIsLoading(true)
    
    const formData = new FormData(e.currentTarget)
    const data: ProjectInputData = {
      name,
      slug,
      description: formData.get("description") as string,
      acronymIds: selectedAcronymIds,
      visibility: formData.get("visibility") as Visibility,
      status: formData.get("status") as string,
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

  const toggleAcronym = (id: string) => {
    setSelectedAcronymIds(prev => 
      prev.includes(id) 
        ? prev.filter(aId => aId !== id) 
        : [...prev, id]
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Nome do Projeto</Label>
            <Input
              id="name"
              name="name"
              placeholder="Ex: Sistema de Gestão"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="slug" className="flex items-center justify-between">
              Slug
              <button 
                type="button" 
                onClick={() => setIsAutoSlug(!isAutoSlug)}
                className="text-[10px] uppercase font-bold text-primary hover:underline"
              >
                {isAutoSlug ? "Manual" : "Automático"}
              </button>
            </Label>
            <Input
              id="slug"
              name="slug"
              placeholder="ex-sistema-gestao"
              value={slug}
              onChange={(e) => {
                setSlug(e.target.value)
                setIsAutoSlug(false)
              }}
              required
            />
          </div>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="acronyms">Siglas Associadas</Label>
          <MultiSelectAcronyms
            acronyms={acronyms}
            selectedIds={selectedAcronymIds}
            onSelect={setSelectedAcronymIds}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="visibility">Visibilidade</Label>
            <Select name="visibility" defaultValue="INTERNAL">
              <SelectTrigger>
                <div className="flex items-center gap-2">
                  <SelectValue placeholder="Selecione a visibilidade" />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="INTERNAL">
                  <div className="flex items-center gap-2">
                    <Globe size={14} className="text-muted-foreground" />
                    <span>INTERNAL (Público Interno)</span>
                  </div>
                </SelectItem>
                <SelectItem value="PRIVATE">
                  <div className="flex items-center gap-2">
                    <Lock size={14} className="text-muted-foreground" />
                    <span>PRIVATE (Membros da Sigla)</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="status">Status</Label>
            <Select name="status" defaultValue="Ativo">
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
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Descrição detalhada do projeto"
              className="min-h-[100px]"
            />
          </div>
        </div>

      </div>
      <div className="flex justify-end gap-3 pt-4 border-t">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isLoading} className="min-w-[120px]">
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Criar Projeto
        </Button>
      </div>
    </form>
  )
}
