"use client"

import React, { useCallback, useEffect, useMemo, useState } from "react"
import { Loader2, Plus, Search } from "lucide-react"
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
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import {
  createApi,
  listApis,
  listApplicationsForApi,
  listCatalogAcronyms,
} from "../_actions/api-actions"

type AcronymOption = Awaited<ReturnType<typeof listCatalogAcronyms>>[number]
type ApplicationOption = Awaited<ReturnType<typeof listApplicationsForApi>>[number]
type ApiItem = Awaited<ReturnType<typeof listApis>>[number]

const VISIBILITY_OPTIONS = [
  { value: "INTERNAL", label: "Interno" },
  { value: "PRIVATE", label: "Privado" },
]

type NewApiState = {
  acronymId: string
  applicationId: string
  name: string
  slug: string
  description: string
  visibility: string
  protocol: string
  version: string
  specUrl: string
  directEnabled: boolean
  directUrl: string
  directEnv: string
  gatewayEnabled: boolean
  gatewayUrl: string
  gatewayEnv: string
  gatewayName: string
}

function buildNewApi(acronymId = "", applicationId = ""): NewApiState {
  return {
    acronymId,
    applicationId,
    name: "",
    slug: "",
    description: "",
    visibility: "INTERNAL",
    protocol: "",
    version: "",
    specUrl: "",
    directEnabled: false,
    directUrl: "",
    directEnv: "",
    gatewayEnabled: false,
    gatewayUrl: "",
    gatewayEnv: "",
    gatewayName: "",
  }
}

function getVisibilityLabel(value: string) {
  return VISIBILITY_OPTIONS.find((opt) => opt.value === value)?.label ?? value
}

export function ApiCatalog({
  initialApis = [],
  initialAcronyms = [],
}: {
  initialApis?: ApiItem[]
  initialAcronyms?: AcronymOption[]
} = {}) {
  const [loading, setLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [apis, setApis] = useState<ApiItem[]>(initialApis)
  const [acronyms, setAcronyms] = useState<AcronymOption[]>(initialAcronyms)
  const [filterApplications, setFilterApplications] = useState<ApplicationOption[]>([])
  const [formApplications, setFormApplications] = useState<ApplicationOption[]>([])

  const [searchTerm, setSearchTerm] = useState("")
  const [selectedAcronymId, setSelectedAcronymId] = useState("")
  const [selectedApplicationId, setSelectedApplicationId] = useState("")

  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState<number | "all">(10)

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [newApi, setNewApi] = useState<NewApiState>(() => buildNewApi())

  const loadAcronyms = useCallback(async () => {
    try {
      const data = await listCatalogAcronyms()
      setAcronyms(data)
    } catch (e: any) {
      toast.error(e?.message || "Falha ao carregar siglas")
    }
  }, [])

  const loadApis = useCallback(
    async (filters: { acronymId: string | null; applicationId: string | null; search: string | null }) => {
      setLoading(true)
      try {
        const data = await listApis(filters)
        setApis(data)
      } catch (e: any) {
        toast.error(e?.message || "Falha ao carregar APIs")
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const loadApplicationsForFilter = useCallback(async (acronymId: string) => {
    if (!acronymId) {
      setFilterApplications([])
      return
    }
    try {
      const data = await listApplicationsForApi({ acronymId })
      setFilterApplications(data)
    } catch (e: any) {
      toast.error(e?.message || "Falha ao carregar aplicações")
    }
  }, [])

  const loadApplicationsForForm = useCallback(async (acronymId: string) => {
    if (!acronymId) {
      setFormApplications([])
      return
    }
    try {
      const data = await listApplicationsForApi({ acronymId })
      setFormApplications(data)
    } catch (e: any) {
      toast.error(e?.message || "Falha ao carregar aplicações")
    }
  }, [])

  const activeFilters = useMemo(
    () => ({
      acronymId: selectedAcronymId || null,
      applicationId: selectedApplicationId || null,
      search: searchTerm.trim() || null,
    }),
    [selectedAcronymId, selectedApplicationId, searchTerm]
  )

  useEffect(() => {
    if (initialAcronyms.length === 0) {
      loadAcronyms()
    }
  }, [loadAcronyms, initialAcronyms.length])

  useEffect(() => {
    loadApplicationsForFilter(selectedAcronymId)
  }, [selectedAcronymId, loadApplicationsForFilter])

  useEffect(() => {
    loadApplicationsForForm(newApi.acronymId)
  }, [newApi.acronymId, loadApplicationsForForm])

  const isInitialMount = React.useRef(true)

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false
      if (initialApis.length > 0) return
    }

    const handle = setTimeout(() => {
      loadApis(activeFilters)
    }, 300)
    return () => clearTimeout(handle)
  }, [activeFilters, loadApis, initialApis.length])

  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, selectedAcronymId, selectedApplicationId])

  const totalItems = apis.length
  const totalPages =
    pageSize === "all" ? 1 : Math.max(1, Math.ceil(totalItems / pageSize))

  const paginatedApis = useMemo(() => {
    if (pageSize === "all") return apis
    const start = (currentPage - 1) * pageSize
    return apis.slice(start, start + pageSize)
  }, [apis, currentPage, pageSize])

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
    searchTerm.trim().length > 0 || selectedAcronymId.length > 0 || selectedApplicationId.length > 0

  const handleOpenDialog = () => {
    setNewApi(buildNewApi(selectedAcronymId, selectedApplicationId))
    setIsDialogOpen(true)
  }

  const handleCloseDialog = (open: boolean) => {
    setIsDialogOpen(open)
    if (!open) {
      setNewApi(buildNewApi(selectedAcronymId, selectedApplicationId))
    }
  }

  const handleCreateApi = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!newApi.applicationId || !newApi.name.trim()) return

    setIsSaving(true)
    try {
      const exposures = []
      if (newApi.directEnabled) {
        exposures.push({
          type: "DIRECT" as const,
          url: newApi.directUrl,
          environment: newApi.directEnv || undefined,
        })
      }
      if (newApi.gatewayEnabled) {
        exposures.push({
          type: "GATEWAY" as const,
          url: newApi.gatewayUrl,
          environment: newApi.gatewayEnv || undefined,
          gatewayName: newApi.gatewayName || undefined,
        })
      }

      await createApi({
        applicationId: newApi.applicationId,
        name: newApi.name,
        slug: newApi.slug || undefined,
        description: newApi.description || undefined,
        visibility: newApi.visibility,
        protocol: newApi.protocol || undefined,
        version: newApi.version || undefined,
        specUrl: newApi.specUrl || undefined,
        exposures,
      })
      toast.success("API criada")
      setIsDialogOpen(false)
      setNewApi(buildNewApi(selectedAcronymId, selectedApplicationId))
      await loadApis(activeFilters)
    } catch (e: any) {
      toast.error(e?.message || "Falha ao criar API")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Catálogo de APIs</h1>
          <p className="text-muted-foreground">
            Consulte e mantenha as APIs organizadas por sigla e aplicação.
          </p>
        </div>
        <Button onClick={handleOpenDialog} className="gap-2">
          <Plus size={18} />
          Nova API
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <CardTitle>APIs cadastradas</CardTitle>
            <div className="flex flex-col sm:flex-row items-center gap-2 w-full lg:w-auto">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Pesquisar APIs..."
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
                  setSelectedApplicationId("")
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
                value={selectedApplicationId || "all"}
                onValueChange={(value) =>
                  setSelectedApplicationId(value === "all" ? "" : value)
                }
                disabled={!selectedAcronymId}
              >
                <SelectTrigger className="w-full sm:w-52">
                  <SelectValue placeholder="Todas as aplicações" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  {filterApplications.map((app) => (
                    <SelectItem key={app.id} value={app.id}>
                      {app.name}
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
                    setSelectedApplicationId("")
                  }}
                >
                  Limpar filtros
                </Button>
              ) : null}
            </div>
          </div>
          <CardDescription>
            Total de {totalItems} APIs encontradas.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>API</TableHead>
                  <TableHead>Sigla</TableHead>
                  <TableHead>Aplicação</TableHead>
                  <TableHead>Visibilidade</TableHead>
                  <TableHead className="text-right">Exposições</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Carregando APIs...
                      </span>
                    </TableCell>
                  </TableRow>
                ) : paginatedApis.length > 0 ? (
                  paginatedApis.map((api) => {
                    const gatewayCount = api.exposures.filter((exposure) => exposure.type === "GATEWAY").length
                    const directCount = api.exposures.filter((exposure) => exposure.type === "DIRECT").length
                    const hasExposure = gatewayCount + directCount > 0
                    const protocolInfo = [api.protocol, api.version].filter(Boolean).join(" · ")

                    return (
                      <TableRow key={api.id}>
                        <TableCell className="font-medium">
                          <div className="flex flex-col">
                            <span>{api.name}</span>
                            <span className="text-xs text-muted-foreground">{api.slug}</span>
                            {protocolInfo ? (
                              <span className="text-xs text-muted-foreground">{protocolInfo}</span>
                            ) : null}
                          </div>
                        </TableCell>
                        <TableCell className="font-semibold text-primary">
                          {api.application?.acronym?.code || "-"}
                        </TableCell>
                        <TableCell>{api.application?.name || "-"}</TableCell>
                        <TableCell>
                          <Badge variant={api.visibility === "PRIVATE" ? "destructive" : "secondary"}>
                            {getVisibilityLabel(api.visibility)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex flex-wrap justify-end gap-2">
                            {!hasExposure && <Badge variant="outline">Sem exposição</Badge>}
                            {gatewayCount > 0 && <Badge variant="outline">{gatewayCount} gateway</Badge>}
                            {directCount > 0 && <Badge variant="outline">{directCount} direta</Badge>}
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                      Nenhuma API encontrada.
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

      <Dialog open={isDialogOpen} onOpenChange={handleCloseDialog}>
        <DialogContent className="sm:max-w-2xl">
          <form onSubmit={handleCreateApi} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Nova API</DialogTitle>
              <DialogDescription>
                Informe a sigla, aplicação e os detalhes de exposição.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label>Sigla</Label>
                <Select
                  value={newApi.acronymId}
                  onValueChange={(value) =>
                    setNewApi((prev) => ({
                      ...prev,
                      acronymId: value,
                      applicationId: "",
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a sigla" />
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
                <Label>Aplicação</Label>
                <Select
                  value={newApi.applicationId}
                  onValueChange={(value) =>
                    setNewApi((prev) => ({ ...prev, applicationId: value }))
                  }
                  disabled={!newApi.acronymId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a aplicação" />
                  </SelectTrigger>
                  <SelectContent>
                    {formApplications.map((app) => (
                      <SelectItem key={app.id} value={app.id}>
                        {app.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label>Nome da API</Label>
                <Input
                  value={newApi.name}
                  onChange={(e) => setNewApi((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Ex: API de Crédito PJ"
                />
              </div>

              <div className="grid gap-2">
                <Label>Slug (opcional)</Label>
                <Input
                  value={newApi.slug}
                  onChange={(e) => setNewApi((prev) => ({ ...prev, slug: e.target.value }))}
                  placeholder="Gerado automaticamente se vazio"
                />
              </div>

              <div className="grid gap-2">
                <Label>Descrição</Label>
                <Textarea
                  value={newApi.description}
                  onChange={(e) => setNewApi((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="Resumo da API"
                />
              </div>

              <div className="grid gap-2">
                <Label>Visibilidade</Label>
                <Select
                  value={newApi.visibility}
                  onValueChange={(value) => setNewApi((prev) => ({ ...prev, visibility: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {VISIBILITY_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Protocolo</Label>
                  <Input
                    value={newApi.protocol}
                    onChange={(e) => setNewApi((prev) => ({ ...prev, protocol: e.target.value }))}
                    placeholder="REST, GraphQL, gRPC..."
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Versão</Label>
                  <Input
                    value={newApi.version}
                    onChange={(e) => setNewApi((prev) => ({ ...prev, version: e.target.value }))}
                    placeholder="v1"
                  />
                </div>
              </div>

              <div className="grid gap-2">
                <Label>URL da especificação</Label>
                <Input
                  value={newApi.specUrl}
                  onChange={(e) => setNewApi((prev) => ({ ...prev, specUrl: e.target.value }))}
                  placeholder="https://.../openapi.json"
                />
              </div>

              <div className="grid gap-3">
                <div className="flex items-center justify-between">
                  <Label>Exposição direta</Label>
                  <Switch
                    checked={newApi.directEnabled}
                    onCheckedChange={(checked) =>
                      setNewApi((prev) => ({ ...prev, directEnabled: checked }))
                    }
                  />
                </div>
                {newApi.directEnabled ? (
                  <div className="grid gap-2">
                    <Input
                      value={newApi.directUrl}
                      onChange={(e) => setNewApi((prev) => ({ ...prev, directUrl: e.target.value }))}
                      placeholder="https://api.empresa.com/servico"
                    />
                    <Input
                      value={newApi.directEnv}
                      onChange={(e) => setNewApi((prev) => ({ ...prev, directEnv: e.target.value }))}
                      placeholder="Ambiente (opcional)"
                    />
                  </div>
                ) : null}
              </div>

              <div className="grid gap-3">
                <div className="flex items-center justify-between">
                  <Label>API Gateway</Label>
                  <Switch
                    checked={newApi.gatewayEnabled}
                    onCheckedChange={(checked) =>
                      setNewApi((prev) => ({ ...prev, gatewayEnabled: checked }))
                    }
                  />
                </div>
                {newApi.gatewayEnabled ? (
                  <div className="grid gap-2">
                    <Input
                      value={newApi.gatewayName}
                      onChange={(e) => setNewApi((prev) => ({ ...prev, gatewayName: e.target.value }))}
                      placeholder="Nome do gateway (ex: Apigee)"
                    />
                    <Input
                      value={newApi.gatewayUrl}
                      onChange={(e) => setNewApi((prev) => ({ ...prev, gatewayUrl: e.target.value }))}
                      placeholder="https://gateway.empresa.com/servico"
                    />
                    <Input
                      value={newApi.gatewayEnv}
                      onChange={(e) => setNewApi((prev) => ({ ...prev, gatewayEnv: e.target.value }))}
                      placeholder="Ambiente (opcional)"
                    />
                  </div>
                ) : null}
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isSaving || !newApi.applicationId || !newApi.name.trim()}
              >
                {isSaving ? "Salvando..." : "Criar API"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
