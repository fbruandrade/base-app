"use client"

import { cn } from "@/lib/utils"
import React, { useState, useEffect } from "react"
import { Plus, Pencil, Trash2, Loader2, Search, Filter, Check, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { toast } from "sonner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { createAcronym, updateAcronym, deleteAcronym, AcronymUpdateData } from "../_actions/acronym-actions"
import { useSession } from "@/lib/auth-client"
import Link from "next/link"

interface TeamMember {
  username: string
  name: string
  phone?: string | null
}

interface Acronym {
  id: string
  code: string
  name: string
  identifier: string | null
  description: string | null
  status: string | null
  impact: string | null
  categorization: string | null
  organization: string | null
  type: string | null
  origin: string | null
  implementationDate: Date | null
  company: string | null
  platform: string | null
  family: string | null
  functionalities: string | null
  sustainabilityTeam: TeamMember[]
  projectTeam: TeamMember[]
}

interface AcronymManagerProps {
  initialAcronyms: Acronym[]
}

export function AcronymManager({ initialAcronyms }: AcronymManagerProps) {
  const { data: session } = useSession()
  const isAdmin = session?.user?.role === "admin"
  
  const [acronyms, setAcronyms] = useState<Acronym[]>(initialAcronyms)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string[]>([])
  const [editingAcronym, setEditingAcronym] = useState<Acronym | null>(null)
  const [isReadOnly, setIsReadOnly] = useState(false)
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState<number | 'all'>(10)

  // Abrir modal de edição se houver código na URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const editCode = params.get('edit')
    if (editCode) {
      const acronym = acronyms.find(a => a.code === editCode.toUpperCase())
      if (acronym) {
        handleOpenDialog(acronym, false)
        // Limpar o parâmetro da URL sem recarregar
        const url = new URL(window.location.href)
        url.searchParams.delete('edit')
        window.history.replaceState({}, '', url)
      }
    }
  }, [acronyms])

  // Form states
  const [formData, setFormData] = useState<Partial<AcronymUpdateData>>({
    code: "",
    name: "",
    identifier: "",
    description: "",
    status: "",
    impact: "",
    categorization: "",
    organization: "",
    type: "",
    origin: "",
    company: "",
    platform: "",
    family: "",
    functionalities: "",
    sustainabilityTeam: [],
    projectTeam: [],
  })

  const handleOpenDialog = (acronym?: Acronym, readOnly = false) => {
    setIsReadOnly(readOnly)
    if (acronym) {
      setEditingAcronym(acronym)
      setFormData({
        code: acronym.code,
        name: acronym.name,
        identifier: acronym.identifier || "",
        description: acronym.description || "",
        status: acronym.status || "",
        impact: acronym.impact || "",
        categorization: acronym.categorization || "",
        organization: acronym.organization || "",
        type: acronym.type || "",
        origin: acronym.origin || "",
        implementationDate: acronym.implementationDate ? new Date(acronym.implementationDate) : undefined,
        company: acronym.company || "",
        platform: acronym.platform || "",
        family: acronym.family || "",
        functionalities: acronym.functionalities || "",
        sustainabilityTeam: acronym.sustainabilityTeam.map(m => ({ username: m.username, name: m.name, phone: m.phone || undefined })),
        projectTeam: acronym.projectTeam.map(m => ({ username: m.username, name: m.name, phone: m.phone || undefined })),
      })
    } else {
      setEditingAcronym(null)
      setFormData({
        code: "",
        name: "",
        identifier: "",
        description: "",
        status: "",
        impact: "",
        categorization: "",
        organization: "",
        type: "",
        origin: "",
        company: "",
        platform: "",
        family: "",
        functionalities: "",
        sustainabilityTeam: [],
        projectTeam: [],
      })
    }
    setIsDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const data = formData as AcronymUpdateData
      if (editingAcronym) {
        const updated = await updateAcronym(editingAcronym.id, data)
        setAcronyms(acronyms.map((a) => (a.id === updated.id ? updated : a)))
        toast.success("Sigla atualizada com sucesso!")
      } else {
        const created = await createAcronym(data)
        setAcronyms([...acronyms, created].sort((a, b) => a.code.localeCompare(b.code)))
        toast.success("Sigla criada com sucesso!")
      }
      setIsDialogOpen(false)
    } catch (error) {
      toast.error("Erro ao salvar sigla. Verifique se o código já existe.")
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const addTeamMember = (team: 'sustainabilityTeam' | 'projectTeam') => {
    setFormData(prev => ({
      ...prev,
      [team]: [...(prev[team] || []), { username: "", name: "", phone: "" }]
    }))
  }

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, "")
    if (numbers.length <= 11) {
      if (numbers.length <= 2) return numbers
      if (numbers.length <= 6) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`
      if (numbers.length <= 10) return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 6)}-${numbers.slice(6)}`
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`
    }
    return value.slice(0, 15)
  }

  const updateTeamMember = (team: 'sustainabilityTeam' | 'projectTeam', index: number, field: string, value: string) => {
    setFormData(prev => {
      const newTeam = [...(prev[team] || [])]
      let finalValue = value
      if (field === 'phone') {
        finalValue = formatPhone(value)
      }
      newTeam[index] = { ...newTeam[index], [field]: finalValue }
      return { ...prev, [team]: newTeam }
    })
  }

  const removeTeamMember = (team: 'sustainabilityTeam' | 'projectTeam', index: number) => {
    setFormData(prev => ({
      ...prev,
      [team]: (prev[team] || []).filter((_, i) => i !== index)
    }))
  }

  const filteredAcronyms = acronyms.filter((a) => {
    const matchesSearch =
      a.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.name.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter.length === 0 || (a.status && statusFilter.includes(a.status))
    
    return matchesSearch && matchesStatus
  })

  // Pagination logic
  const totalItems = filteredAcronyms.length
  const totalPages = pageSize === 'all' ? 1 : Math.ceil(totalItems / (pageSize as number))
  const paginatedAcronyms = pageSize === 'all' 
    ? filteredAcronyms 
    : filteredAcronyms.slice((currentPage - 1) * (pageSize as number), currentPage * (pageSize as number))

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, statusFilter, pageSize])

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir esta sigla?")) return

    try {
      await deleteAcronym(id)
      setAcronyms(acronyms.filter((a) => a.id !== id))
      toast.success("Sigla excluída com sucesso!")
    } catch (error) {
      toast.error("Erro ao excluir sigla.")
      console.error(error)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Cadastro de Siglas</h1>
          <p className="text-muted-foreground">Gerencie as siglas oficiais do Banco Safra.</p>
        </div>
        {isAdmin && (
          <Button onClick={() => handleOpenDialog()} className="gap-2">
            <Plus size={18} />
            Nova Sigla
          </Button>
        )}
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <CardTitle>Siglas Cadastradas</CardTitle>
            <div className="flex flex-col sm:flex-row items-center gap-2 w-full md:w-auto">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Pesquisar..."
                  className="pl-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="w-full sm:w-64">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-between font-normal h-10 px-3">
                      <div className="flex items-center gap-2 truncate">
                        <Filter size={14} className="text-muted-foreground shrink-0" />
                        {statusFilter.length === 0 ? (
                          <span className="text-muted-foreground">Filtrar Status</span>
                        ) : (
                          <div className="flex gap-1 overflow-hidden">
                            <Badge variant="secondary" className="rounded-sm px-1 font-normal lg:hidden">
                              {statusFilter.length}
                            </Badge>
                            <div className="hidden space-x-1 lg:flex">
                              {statusFilter.length > 2 ? (
                                <Badge variant="secondary" className="rounded-sm px-1 font-normal">
                                  {statusFilter.length} selecionados
                                </Badge>
                              ) : (
                                statusFilter.map((status) => (
                                  <Badge
                                    variant="secondary"
                                    key={status}
                                    className="rounded-sm px-1 font-normal"
                                  >
                                    {status}
                                  </Badge>
                                ))
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                      <Plus className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-64 p-0" align="start">
                    <Command>
                      <CommandInput placeholder="Pesquisar status..." />
                      <CommandList>
                        <CommandEmpty>Nenhum status encontrado.</CommandEmpty>
                        <CommandGroup>
                          {["Ativo", "Inativo", "Em Implantação", "Descontinuado", "Suspenso"].map((status) => (
                            <CommandItem
                              key={status}
                              onSelect={() => {
                                setStatusFilter((prev) =>
                                  prev.includes(status)
                                    ? prev.filter((s) => s !== status)
                                    : [...prev, status]
                                )
                              }}
                            >
                              <div
                                className={cn(
                                  "mr-2 flex h-4 w-4 items-center justify-center rounded-sm border border-primary",
                                  statusFilter.includes(status)
                                    ? "bg-primary text-primary-foreground"
                                    : "opacity-50 [&_svg]:invisible"
                                )}
                              >
                                <Check size={14} className="h-4 w-4" />
                              </div>
                              <span>{status}</span>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                        {statusFilter.length > 0 && (
                          <>
                            <CommandSeparator />
                            <CommandGroup>
                              <CommandItem
                                onSelect={() => setStatusFilter([])}
                                className="justify-center text-center"
                              >
                                Limpar filtros
                              </CommandItem>
                            </CommandGroup>
                          </>
                        )}
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </div>
          <CardDescription>
            Total de {filteredAcronyms.length} siglas encontradas.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-24">Sigla</TableHead>
                  <TableHead>Nome Extenso</TableHead>
                  <TableHead className="hidden lg:table-cell">Descrição</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedAcronyms.length > 0 ? (
                  paginatedAcronyms.map((acronym) => (
                    <TableRow 
                      key={acronym.id} 
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => handleOpenDialog(acronym, true)}
                    >
                      <TableCell className="font-bold text-primary">{acronym.code}</TableCell>
                      <TableCell className="font-medium">{acronym.name}</TableCell>
                      <TableCell className="hidden lg:table-cell text-muted-foreground max-w-xs truncate">
                        {acronym.description || "-"}
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={
                            acronym.status === "Ativo" ? "default" : 
                            acronym.status === "Inativo" ? "destructive" : 
                            "secondary"
                          }
                          className={cn(
                            acronym.status === "Ativo" && "bg-emerald-500 hover:bg-emerald-600",
                            acronym.status === "Em Implantação" && "bg-blue-500 hover:bg-blue-600 text-white",
                            acronym.status === "Suspenso" && "bg-amber-500 hover:bg-amber-600 text-white",
                            acronym.status === "Descontinuado" && "bg-slate-500 hover:bg-slate-600 text-white"
                          )}
                        >
                          {acronym.status || "Sem Status"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            asChild
                            className="h-8 w-8 text-muted-foreground hover:text-primary"
                            title="Ver Página"
                          >
                            <Link href={`/acronym/${acronym.code}`}>
                              <ExternalLink size={16} />
                            </Link>
                          </Button>
                          {isAdmin && (
                            <>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleOpenDialog(acronym, false)}
                                className="h-8 w-8 text-muted-foreground hover:text-foreground"
                                title="Editar"
                              >
                                <Pencil size={16} />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDelete(acronym.id)}
                                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                title="Excluir"
                              >
                                <Trash2 size={16} />
                              </Button>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                      Nenhuma sigla encontrada.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination Controls */}
          {totalItems > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4 pt-4 border-t">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>Mostrar</span>
                <Select
                  value={pageSize.toString()}
                  onValueChange={(value) => {
                    setPageSize(value === 'all' ? 'all' : parseInt(value))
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
                Mostrando {pageSize === 'all' ? 1 : (currentPage - 1) * (pageSize as number) + 1} a {
                  pageSize === 'all' 
                    ? totalItems 
                    : Math.min(currentPage * (pageSize as number), totalItems)
                } de {totalItems} registros
              </div>

              {pageSize !== 'all' && totalPages > 1 && (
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
                      .filter(page => {
                        // Exibir primeira, última, atual e vizinhas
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

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-175 h-[80vh] flex flex-col p-0">
          <form onSubmit={handleSubmit} className="flex flex-col h-full">
            <DialogHeader className="px-6 py-6 border-b shrink-0 flex flex-row items-center justify-between">
              <div className="flex flex-col gap-1.5">
                <DialogTitle className="text-xl">
                  {editingAcronym ? (isReadOnly ? "Visualizar Sigla" : "Editar Sigla") : "Nova Sigla"}
                </DialogTitle>
                <DialogDescription>
                  {isReadOnly ? "Informações detalhadas da sigla selecionada." : "Preencha as informações detalhadas da sigla corporativa."}
                </DialogDescription>
              </div>
              {isAdmin && isReadOnly && editingAcronym && (
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setIsReadOnly(false)}
                  className="gap-2 h-9 px-4 border-primary text-primary hover:bg-primary/5"
                >
                  <Pencil size={16} />
                  Editar
                </Button>
              )}
            </DialogHeader>

            <div className="flex-1 overflow-hidden flex flex-col min-h-0">
              <Tabs defaultValue="geral" className="flex-1 flex flex-col min-h-0">
                <div className="px-6 border-b shrink-0">
                  <TabsList className="w-full justify-start rounded-none bg-transparent h-auto p-0 gap-6">
                    <TabsTrigger value="geral" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 py-2 shadow-none">Geral</TabsTrigger>
                    <TabsTrigger value="atributos" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 py-2 shadow-none">Atributos Padrão</TabsTrigger>
                    <TabsTrigger value="equipes" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 py-2 shadow-none">Equipes</TabsTrigger>
                  </TabsList>
                </div>

                <div className="flex-1 min-h-0">
                  <ScrollArea className="h-full">
                    <div className="px-6 py-4">
                      <TabsContent value="geral" className="mt-0 space-y-4 outline-none">
                      <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="code">Sigla</Label>
                        <Input
                          id="code"
                          value={formData.code}
                          onChange={(e) => setFormData(prev => ({ ...prev, code: e.target.value.toUpperCase() }))}
                          placeholder="Ex: IDP"
                          required
                          readOnly={isReadOnly}
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="name">Identificador (Nome por extenso)</Label>
                        <Input
                          id="name"
                          value={formData.name}
                          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                          placeholder="Ex: Internal Developer Portal"
                          required
                          readOnly={isReadOnly}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="status">Status</Label>
                        <Select 
                          value={formData.status} 
                          onValueChange={(value) => setFormData(prev => ({ ...prev, status: value }))}
                          disabled={isReadOnly}
                        >
                          <SelectTrigger id="status">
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
                        <Label htmlFor="impact">Impacto</Label>
                        <Select 
                          value={formData.impact} 
                          onValueChange={(value) => setFormData(prev => ({ ...prev, impact: value }))}
                          disabled={isReadOnly}
                        >
                          <SelectTrigger id="impact">
                            <SelectValue placeholder="Selecione o impacto" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Crítico">Crítico</SelectItem>
                            <SelectItem value="Alto">Alto</SelectItem>
                            <SelectItem value="Médio">Médio</SelectItem>
                            <SelectItem value="Baixo">Baixo</SelectItem>
                            <SelectItem value="Muito Baixo">Muito Baixo</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="description">Descrição</Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Breve descrição da sigla"
                        className="min-h-25"
                        readOnly={isReadOnly}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="categorization">Categorização</Label>
                        <Select 
                          value={formData.categorization} 
                          onValueChange={(value) => setFormData(prev => ({ ...prev, categorization: value }))}
                          disabled={isReadOnly}
                        >
                          <SelectTrigger id="categorization">
                            <SelectValue placeholder="Selecione a categorização" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Core Banking">Core Banking</SelectItem>
                            <SelectItem value="Canais">Canais</SelectItem>
                            <SelectItem value="Suporte">Suporte</SelectItem>
                            <SelectItem value="Meios de Pagamento">Meios de Pagamento</SelectItem>
                            <SelectItem value="Investimentos">Investimentos</SelectItem>
                            <SelectItem value="Seguros">Seguros</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="organization">Organização</Label>
                        <Select 
                          value={formData.organization} 
                          onValueChange={(value) => setFormData(prev => ({ ...prev, organization: value }))}
                          disabled={isReadOnly}
                        >
                          <SelectTrigger id="organization">
                            <SelectValue placeholder="Selecione a organização" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Banco Safra">Banco Safra</SelectItem>
                            <SelectItem value="Safra Corretora">Safra Corretora</SelectItem>
                            <SelectItem value="Safra Asset">Safra Asset</SelectItem>
                            <SelectItem value="Safra Pay">Safra Pay</SelectItem>
                            <SelectItem value="Safra Financeira">Safra Financeira</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="atributos" className="mt-0 space-y-4 outline-none">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="type">Tipo</Label>
                        <Select 
                          value={formData.type} 
                          onValueChange={(value) => setFormData(prev => ({ ...prev, type: value }))}
                          disabled={isReadOnly}
                        >
                          <SelectTrigger id="type">
                            <SelectValue placeholder="Selecione o tipo" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Sistema">Sistema</SelectItem>
                            <SelectItem value="Produto">Produto</SelectItem>
                            <SelectItem value="Area">Área</SelectItem>
                            <SelectItem value="Sistema/Produto">Sistema/Produto</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="origin">Origem</Label>
                        <Select 
                          value={formData.origin} 
                          onValueChange={(value) => setFormData(prev => ({ ...prev, origin: value }))}
                          disabled={isReadOnly}
                        >
                          <SelectTrigger id="origin">
                            <SelectValue placeholder="Selecione a origem" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Interna">Interna</SelectItem>
                            <SelectItem value="Externa">Externa</SelectItem>
                            <SelectItem value="Legado">Legado</SelectItem>
                            <SelectItem value="Adquirido">Adquirido</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="implementationDate">Data Implantação</Label>
                        <Input
                          id="implementationDate"
                          type="date"
                          value={formData.implementationDate ? new Date(formData.implementationDate).toISOString().split('T')[0] : ""}
                          onChange={(e) => setFormData(prev => ({ ...prev, implementationDate: e.target.value ? new Date(e.target.value) : undefined }))}
                          readOnly={isReadOnly}
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="company">Empresa</Label>
                        <Input
                          id="company"
                          value={formData.company}
                          onChange={(e) => setFormData(prev => ({ ...prev, company: e.target.value }))}
                          readOnly={isReadOnly}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="platform">Plataforma</Label>
                        <Select 
                          value={formData.platform} 
                          onValueChange={(value) => setFormData(prev => ({ ...prev, platform: value }))}
                          disabled={isReadOnly}
                        >
                          <SelectTrigger id="platform">
                            <SelectValue placeholder="Selecione a plataforma" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Mainframe">Mainframe</SelectItem>
                            <SelectItem value="Cloud (AWS)">Cloud (AWS)</SelectItem>
                            <SelectItem value="Cloud (Azure)">Cloud (Azure)</SelectItem>
                            <SelectItem value="Cloud (Oracle)">Cloud (Oracle)</SelectItem>
                            <SelectItem value="On-premise">On-premise</SelectItem>
                            <SelectItem value="Mobile">Mobile</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="family">Família (Endevor)</Label>
                        <Input
                          id="family"
                          value={formData.family}
                          onChange={(e) => setFormData(prev => ({ ...prev, family: e.target.value }))}
                          readOnly={isReadOnly}
                        />
                      </div>
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="functionalities">Funcionalidades</Label>
                      <Textarea
                        id="functionalities"
                        value={formData.functionalities}
                        onChange={(e) => setFormData(prev => ({ ...prev, functionalities: e.target.value }))}
                        placeholder="Descreva as funcionalidades"
                        className="min-h-25"
                        readOnly={isReadOnly}
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="equipes" className="mt-0 space-y-6 outline-none">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-semibold">Equipe de Sustentação</h4>
                        {!isReadOnly && (
                          <Button type="button" variant="outline" size="sm" onClick={() => addTeamMember('sustainabilityTeam')}>
                            Adicionar Membro
                          </Button>
                        )}
                      </div>
                      {formData.sustainabilityTeam?.map((member, index) => (
                        <div key={index} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 items-end border p-3 rounded-lg bg-muted/30">
                          <div className="grid gap-1">
                            <Label className="text-[10px] uppercase">Usuário</Label>
                            <Input
                              value={member.username}
                              onChange={(e) => updateTeamMember('sustainabilityTeam', index, 'username', e.target.value)}
                              placeholder="F123456"
                              className="h-8"
                              readOnly={isReadOnly}
                            />
                          </div>
                          <div className="grid gap-1">
                            <Label className="text-[10px] uppercase">Nome</Label>
                            <Input
                              value={member.name}
                              onChange={(e) => updateTeamMember('sustainabilityTeam', index, 'name', e.target.value)}
                              placeholder="Nome completo"
                              className="h-8"
                              readOnly={isReadOnly}
                            />
                          </div>
                          <div className="grid gap-1">
                            <Label className="text-[10px] uppercase">Telefone</Label>
                            <Input
                              value={member.phone || ""}
                              onChange={(e) => updateTeamMember('sustainabilityTeam', index, 'phone', e.target.value)}
                              placeholder="(11) ..."
                              className="h-8"
                              readOnly={isReadOnly}
                            />
                          </div>
                          {!isReadOnly && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeTeamMember('sustainabilityTeam', index)}
                              className="h-8 w-8 text-destructive"
                            >
                              <Trash2 size={14} />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-semibold">Equipe de Projeto</h4>
                        {!isReadOnly && (
                          <Button type="button" variant="outline" size="sm" onClick={() => addTeamMember('projectTeam')}>
                            Adicionar Membro
                          </Button>
                        )}
                      </div>
                      {formData.projectTeam?.map((member, index) => (
                        <div key={index} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 items-end border p-3 rounded-lg bg-muted/30">
                          <div className="grid gap-1">
                            <Label className="text-[10px] uppercase">Usuário</Label>
                            <Input
                              value={member.username}
                              onChange={(e) => updateTeamMember('projectTeam', index, 'username', e.target.value)}
                              placeholder="F123456"
                              className="h-8"
                              readOnly={isReadOnly}
                            />
                          </div>
                          <div className="grid gap-1">
                            <Label className="text-[10px] uppercase">Nome</Label>
                            <Input
                              value={member.name}
                              onChange={(e) => updateTeamMember('projectTeam', index, 'name', e.target.value)}
                              placeholder="Nome completo"
                              className="h-8"
                              readOnly={isReadOnly}
                            />
                          </div>
                          <div className="grid gap-1">
                            <Label className="text-[10px] uppercase">Telefone</Label>
                            <Input
                              value={member.phone || ""}
                              onChange={(e) => updateTeamMember('projectTeam', index, 'phone', e.target.value)}
                              placeholder="(11) ..."
                              className="h-8"
                              readOnly={isReadOnly}
                            />
                          </div>
                          {!isReadOnly && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeTeamMember('projectTeam', index)}
                              className="h-8 w-8 text-destructive"
                            >
                              <Trash2 size={14} />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </TabsContent>
                </div>
              </ScrollArea>
            </div>
          </Tabs>
        </div>

          <DialogFooter className="px-6 py-4 border-t flex justify-between items-center">
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                {isReadOnly ? "Fechar" : "Cancelar"}
              </Button>
              {isReadOnly && editingAcronym && (
                <Button type="button" variant="secondary" className="gap-2" asChild>
                  <Link href={`/acronym/${editingAcronym.code}`}>
                    <ExternalLink size={16} />
                    Ver Página
                  </Link>
                </Button>
              )}
            </div>
            {!isReadOnly && (
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {editingAcronym ? "Salvar Alterações" : "Criar Sigla"}
              </Button>
            )}
          </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
