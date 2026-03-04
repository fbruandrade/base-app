"use client"

import React, { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { Pencil, Trash2, Loader2, Plus, Search } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  deleteApplication,
  listApplications,
  listCatalogAcronyms,
  listProjects,
} from "../_actions/application-actions"

type AcronymOption = Awaited<ReturnType<typeof listCatalogAcronyms>>[number]
type ProjectOption = Awaited<ReturnType<typeof listProjects>>[number]
type ApplicationItem = Awaited<ReturnType<typeof listApplications>>[number]

const VISIBILITY_OPTIONS = [
  { value: "INTERNAL", label: "Interno" },
  { value: "PRIVATE", label: "Privado" },
]

const getVisibilityLabel = (value: string) => {
  return VISIBILITY_OPTIONS.find((opt) => opt.value === value)?.label ?? value
}

export function ApplicationCatalog() {
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [applications, setApplications] = useState<ApplicationItem[]>([])
  const [acronyms, setAcronyms] = useState<AcronymOption[]>([])
  const [filterProjects, setFilterProjects] = useState<ProjectOption[]>([])

  const [searchTerm, setSearchTerm] = useState("")
  const [selectedAcronymId, setSelectedAcronymId] = useState("")
  const [selectedProjectId, setSelectedProjectId] = useState("")

  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState<number | "all">(10)

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [appToDelete, setAppToDelete] = useState<ApplicationItem | null>(null)

  const loadAcronyms = useCallback(async () => {
    try {
      const data = await listCatalogAcronyms()
      setAcronyms(data)
    } catch (e: any) {
      toast.error(e?.message || "Falha ao carregar siglas")
    }
  }, [])

  const loadApplications = useCallback(
    async (filters: { acronymId: string | null; projectId: string | null; search: string | null }) => {
      setLoading(true)
      try {
        const data = await listApplications(filters)
        setApplications(data)
      } catch (e: any) {
        toast.error(e?.message || "Falha ao carregar aplicações")
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const loadProjectsForFilter = useCallback(async (acronymId: string) => {
    if (!acronymId) {
      setFilterProjects([])
      return
    }
    try {
      const data = await listProjects({ acronymId })
      setFilterProjects(data)
    } catch (e: any) {
      toast.error(e?.message || "Falha ao carregar projetos")
    }
  }, [])

  const activeFilters = useMemo(
    () => ({
      acronymId: selectedAcronymId || null,
      projectId: selectedProjectId || null,
      search: searchTerm.trim() || null,
    }),
    [selectedAcronymId, selectedProjectId, searchTerm]
  )

  useEffect(() => {
    loadAcronyms()
  }, [loadAcronyms])

  useEffect(() => {
    loadProjectsForFilter(selectedAcronymId)
  }, [selectedAcronymId, loadProjectsForFilter])

  useEffect(() => {
    const handle = setTimeout(() => {
      loadApplications(activeFilters)
    }, 300)
    return () => clearTimeout(handle)
  }, [activeFilters, loadApplications])

  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, selectedAcronymId, selectedProjectId])

  const totalItems = applications.length
  const totalPages =
    pageSize === "all" ? 1 : Math.max(1, Math.ceil(totalItems / pageSize))

  const paginatedApplications = useMemo(() => {
    if (pageSize === "all") return applications
    const start = (currentPage - 1) * pageSize
    return applications.slice(start, start + pageSize)
  }, [applications, currentPage, pageSize])

  useEffect(() => {
    if (pageSize === "all") {
      setCurrentPage(1)
      return
    }
    if (currentPage > totalPages) {
      setCurrentPage(totalPages)
    }
  }, [currentPage, pageSize, totalPages])

  const hasFilters =
    searchTerm.trim().length > 0 || selectedAcronymId.length > 0 || selectedProjectId.length > 0

  const handleDeleteClick = (app: ApplicationItem) => {
    setAppToDelete(app)
    setIsDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (!appToDelete) return
    setIsSaving(true)
    try {
      await deleteApplication(appToDelete.id)
      toast.success("Aplicação excluída")
      setIsDeleteDialogOpen(false)
      setAppToDelete(null)
      await loadApplications(activeFilters)
    } catch (e: any) {
      toast.error(e?.message || "Falha ao excluir aplicação")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Catálogo de Aplicações</h1>
          <p className="text-muted-foreground">
            Consulte e mantenha as aplicações organizadas por sigla e projeto.
          </p>
        </div>
        <Button asChild className="gap-2">
          <Link href="/applications/new">
            <Plus size={18} />
            Nova aplicação
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <CardTitle>Aplicações cadastradas</CardTitle>
            <div className="flex flex-col sm:flex-row items-center gap-2 w-full lg:w-auto">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Pesquisar aplicações..."
                  className="pl-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select
                value={selectedAcronymId || "all"}
                onValueChange={(value) => {
                  const nextAcronym = value === "all" ? "" : value
                  setSelectedAcronymId(nextAcronym)
                  setSelectedProjectId("")
                }}
              >
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Todas as siglas" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  {acronyms.map((acronym) => (
                    <SelectItem key={acronym.id} value={acronym.id}>
                      {acronym.code} - {acronym.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={selectedProjectId || "all"}
                onValueChange={(value) =>
                  setSelectedProjectId(value === "all" ? "" : value)
                }
                disabled={!selectedAcronymId}
              >
                <SelectTrigger className="w-full sm:w-52">
                  <SelectValue placeholder="Todos os projetos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {filterProjects.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {hasFilters ? (
                <Button
                  variant="ghost"
                  className="text-muted-foreground"
                  onClick={() => {
                    setSearchTerm("")
                    setSelectedAcronymId("")
                    setSelectedProjectId("")
                  }}
                >
                  Limpar filtros
                </Button>
              ) : null}
            </div>
          </div>
          <CardDescription>
            Total de {totalItems} aplicações encontradas.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Aplicação</TableHead>
                  <TableHead>Sigla</TableHead>
                  <TableHead>Projetos</TableHead>
                  <TableHead>Visibilidade</TableHead>
                  <TableHead className="text-right">APIs</TableHead>
                  <TableHead className="w-20"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Carregando aplicações...
                      </span>
                    </TableCell>
                  </TableRow>
                ) : paginatedApplications.length > 0 ? (
                  paginatedApplications.map((app) => {
                    const gatewayCount = app.apis.reduce(
                      (acc, api) =>
                        acc + api.exposures.filter((exposure) => exposure.type === "GATEWAY").length,
                      0
                    )
                    const directCount = app.apis.reduce(
                      (acc, api) =>
                        acc + api.exposures.filter((exposure) => exposure.type === "DIRECT").length,
                      0
                    )

                    return (
                      <TableRow key={app.id}>
                        <TableCell className="font-medium">
                          <div className="flex flex-col">
                            <span>{app.name}</span>
                            <span className="text-xs text-muted-foreground">{app.slug}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-semibold text-primary">
                          {app.acronym?.code || "-"}
                        </TableCell>
                        <TableCell>
                          {app.projects && app.projects.length > 0
                            ? app.projects.map((p: any) => p.name).join(", ")
                            : "-"}
                        </TableCell>
                        <TableCell>
                          <Badge variant={app.visibility === "PRIVATE" ? "destructive" : "secondary"}>
                            {getVisibilityLabel(app.visibility)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex flex-wrap justify-end gap-2">
                            <Badge variant="secondary">{app.apis.length} APIs</Badge>
                            <Badge variant="outline">{gatewayCount} gateway</Badge>
                            <Badge variant="outline">{directCount} direta</Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              asChild
                            >
                              <Link href={`/applications/${app.slug}/edit`}>
                                <Pencil size={16} className="text-muted-foreground" />
                              </Link>
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteClick(app)}
                            >
                              <Trash2 size={16} className="text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                      Nenhuma aplicação encontrada.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {totalItems > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4 pt-4 border-t">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>Mostrar</span>
                <Select
                  value={pageSize.toString()}
                  onValueChange={(value) => {
                    setPageSize(value === "all" ? "all" : parseInt(value, 10))
                  }}
                >
                  <SelectTrigger className="w-[100px] h-8">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                    <SelectItem value="100">100</SelectItem>
                    <SelectItem value="all">Todos</SelectItem>
                  </SelectContent>
                </Select>
                <span>registros por página</span>
              </div>

              <div className="text-sm text-muted-foreground">
                Mostrando {pageSize === "all" ? 1 : (currentPage - 1) * (pageSize as number) + 1} a{" "}
                {pageSize === "all"
                  ? totalItems
                  : Math.min(currentPage * (pageSize as number), totalItems)}{" "}
                de {totalItems} registros
              </div>

              {pageSize !== "all" && totalPages > 1 && (
                <Pagination className="w-auto mx-0">
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        onClick={(e) => {
                          e.preventDefault()
                          if (currentPage > 1) setCurrentPage(currentPage - 1)
                        }}
                        className={cn(currentPage === 1 && "pointer-events-none opacity-50")}
                      />
                    </PaginationItem>

                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter((page) => {
                        return page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1
                      })
                      .map((page, index, array) => {
                        const showEllipsis = index > 0 && page - array[index - 1] > 1

                        return (
                          <React.Fragment key={page}>
                            {showEllipsis && (
                              <PaginationItem>
                                <PaginationEllipsis />
                              </PaginationItem>
                            )}
                            <PaginationItem>
                              <PaginationLink
                                href="#"
                                onClick={(e) => {
                                  e.preventDefault()
                                  setCurrentPage(page)
                                }}
                                isActive={currentPage === page}
                              >
                                {page}
                              </PaginationLink>
                            </PaginationItem>
                          </React.Fragment>
                        )
                      })}

                    <PaginationItem>
                      <PaginationNext
                        href="#"
                        onClick={(e) => {
                          e.preventDefault()
                          if (currentPage < totalPages) setCurrentPage(currentPage + 1)
                        }}
                        className={cn(currentPage === totalPages && "pointer-events-none opacity-50")}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Diálogo de Exclusão */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir aplicação</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir a aplicação <strong>{appToDelete?.name}</strong>?
              Esta ação não pode ser desfeita e removerá todas as APIs associadas.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
              disabled={isSaving}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={isSaving}
            >
              {isSaving ? "Excluindo..." : "Excluir"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
