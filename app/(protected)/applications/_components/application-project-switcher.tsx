"use client"

import React, { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Loader2, X } from "lucide-react"
import { listCatalogAcronyms, listProjects, associateApplicationToProject, disassociateApplicationFromProject } from "../_actions/application-actions"

interface ProjectInfo {
  id: string
  name: string
  slug?: string
  acronyms: { id: string; code: string; name: string }[]
}

interface ApplicationProjectSwitcherProps {
  applicationId: string
  currentProjects?: ProjectInfo[]
}

export function ApplicationProjectSwitcher({ applicationId, currentProjects = [] }: ApplicationProjectSwitcherProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)

  const [acronyms, setAcronyms] = useState<{ id: string; code: string; name: string }[]>([])
  const [projects, setProjects] = useState<{ id: string; name: string }[]>([])

  const [selectedAcronymId, setSelectedAcronymId] = useState<string>("")
  const [selectedProjectId, setSelectedProjectId] = useState<string>("")

  useEffect(() => setMounted(true), [])

  const loadAcronyms = useCallback(async () => {
    try {
      const data = await listCatalogAcronyms()
      setAcronyms(data)
    } catch (e: any) {
      toast.error(e?.message || "Falha ao carregar siglas")
    }
  }, [])

  const loadProjects = useCallback(async (acronymId: string) => {
    if (!acronymId) {
      setProjects([])
      return
    }
    try {
      const data = await listProjects({ acronymId })
      setProjects(data)
    } catch (e: any) {
      toast.error(e?.message || "Falha ao carregar projetos")
    }
  }, [])

  useEffect(() => {
    loadAcronyms()
  }, [loadAcronyms])

  useEffect(() => {
    if (selectedAcronymId) {
      loadProjects(selectedAcronymId)
    } else {
      setProjects([])
    }
  }, [selectedAcronymId, loadProjects])

  const canSubmit = useMemo(() => !!selectedProjectId, [selectedProjectId])

  const handleAssociate = async () => {
    if (!canSubmit) return
    setLoading(true)
    try {
      await associateApplicationToProject({ applicationId, projectId: selectedProjectId })
      toast.success("Aplicação associada ao projeto")
      setSelectedProjectId("")
      router.refresh()
    } catch (e: any) {
      toast.error(e?.message || "Falha ao associar aplicação")
    } finally {
      setLoading(false)
    }
  }

  const handleRemove = async (projectId: string) => {
    setLoading(true)
    try {
      await disassociateApplicationFromProject({ applicationId, projectId })
      toast.success("Aplicação removida do projeto")
      router.refresh()
    } catch (e: any) {
      toast.error(e?.message || "Falha ao desassociar aplicação")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Projetos da Aplicação</CardTitle>
        <CardDescription>
          Visualize os projetos atuais e gerencie as associações.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="text-sm text-muted-foreground">Projetos atuais</div>
          {currentProjects.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {currentProjects.map((project) => (
                <div key={project.id} className="flex items-center gap-1 border rounded-md px-2 py-1">
                  <Link href={`/projects/${project.slug || project.id}`} className="font-medium text-sm underline underline-offset-4">
                    {project.name}
                  </Link>
                  {project.acronyms?.map((a) => (
                    <Badge key={a.id} variant="secondary" className="text-[10px]">{a.code}</Badge>
                  ))}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-5 w-5 ml-1"
                    onClick={() => handleRemove(project.id)}
                    disabled={loading}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <span className="italic text-sm text-muted-foreground">Sem projeto associado</span>
          )}
        </div>

        <Separator />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <div className="text-sm font-medium mb-1">Filtrar por sigla</div>
            {mounted ? (
              <Select value={selectedAcronymId || ""} onValueChange={(v) => { setSelectedAcronymId(v); setSelectedProjectId("") }}>
                <SelectTrigger>
                  <SelectValue placeholder="Escolha a sigla" />
                </SelectTrigger>
                <SelectContent>
                  {acronyms.map((ac) => (
                    <SelectItem key={ac.id} value={ac.id}>{ac.code} - {ac.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <div className="h-9 border rounded-md flex items-center justify-center text-xs text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> Carregando...
              </div>
            )}
          </div>

          <div>
            <div className="text-sm font-medium mb-1">Adicionar projeto</div>
            {mounted ? (
              <Select value={selectedProjectId || ""} onValueChange={setSelectedProjectId} disabled={!selectedAcronymId}>
                <SelectTrigger>
                  <SelectValue placeholder={selectedAcronymId ? "Escolha o projeto" : "Selecione uma sigla primeiro"} />
                </SelectTrigger>
                <SelectContent>
                  {projects
                    .filter((p) => !currentProjects.some((cp) => cp.id === p.id))
                    .map((p) => (
                      <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                    ))}
                </SelectContent>
              </Select>
            ) : (
              <div className="h-9 border rounded-md flex items-center justify-center text-xs text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> Carregando...
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end">
          <Button onClick={handleAssociate} disabled={!canSubmit || loading}>
            {loading ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Salvando...</>) : ("Adicionar ao projeto")}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
