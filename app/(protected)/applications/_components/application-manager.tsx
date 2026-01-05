"use client"

import React, { useState, useMemo } from "react"
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Loader2, 
  Search, 
  Filter, 
  Eye, 
  MoreHorizontal,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink
} from "lucide-react"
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
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { updateApplication } from "../_actions/application-actions"
import { useSession } from "@/lib/auth-client"

interface Application {
  id: string
  name: string
  description: string | null
  acronymId: string
  acronym: {
    code: string
    name: string
  }
  businessDomain: string | null
  boundedContext: string | null
  type: string | null
  criticality: string | null
  status: string | null
  currentVersion: string | null
  createdAt: Date
  updatedAt: Date
}

interface ApplicationManagerProps {
  initialApplications: Application[]
}

export function ApplicationManager({ initialApplications }: ApplicationManagerProps) {
  const { data: session } = useSession()
  const isAdmin = session?.user?.role === "admin"
  
  const [applications, setApplications] = useState<Application[]>(initialApplications)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [editingApplication, setEditingApplication] = useState<Application | null>(null)
  const [viewingApplication, setViewingApplication] = useState<Application | null>(null)
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState<number | 'all'>(10)

  const filteredApplications = useMemo(() => {
    return applications.filter(app => 
      app.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.acronym.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.acronym.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [applications, searchTerm])

  const totalPages = pageSize === 'all' ? 1 : Math.ceil(filteredApplications.length / (pageSize as number))
  
  const paginatedApplications = useMemo(() => {
    if (pageSize === 'all') return filteredApplications
    const start = (currentPage - 1) * (pageSize as number)
    return filteredApplications.slice(start, start + (pageSize as number))
  }, [filteredApplications, currentPage, pageSize])

  const handleEdit = (app: Application) => {
    setEditingApplication(app)
    setIsDialogOpen(true)
  }

  const handleView = (app: Application) => {
    setViewingApplication(app)
    setIsDetailsOpen(true)
  }

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!editingApplication) return

    setIsLoading(true)
    try {
      const formData = new FormData(e.currentTarget)
      const data = Object.fromEntries(formData.entries())
      
      const result = await updateApplication(editingApplication.id, data)
      
      if (result.success) {
        setApplications(prev => prev.map(a => a.id === editingApplication.id ? { ...a, ...result.data } : a))
        toast.success("Aplicação atualizada com sucesso")
        setIsDialogOpen(false)
        setEditingApplication(null)
      } else {
        toast.error(result.error || "Erro ao atualizar aplicação")
      }
    } catch (error) {
      toast.error("Erro inesperado")
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusBadge = (status: string | null) => {
    switch (status?.toLowerCase()) {
      case 'ativo':
        return <Badge className="bg-green-500/10 text-green-500 hover:bg-green-500/20">Ativo</Badge>
      case 'inativo':
        return <Badge variant="destructive">Inativo</Badge>
      case 'em desenvolvimento':
        return <Badge variant="outline" className="text-blue-500 border-blue-500">Desenvolvimento</Badge>
      default:
        return <Badge variant="secondary">{status || 'N/A'}</Badge>
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Aplicações</h1>
          <p className="text-muted-foreground">Gerencie o catálogo de aplicações e seus detalhes.</p>
        </div>
        <div className="flex items-center gap-2">
          {isAdmin && (
            <Button disabled>
              <Plus className="mr-2 h-4 w-4" /> Nova Aplicação
            </Button>
          )}
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome ou sigla..."
                className="pl-8"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value)
                  setCurrentPage(1)
                }}
              />
            </div>
            <div className="flex items-center gap-2 w-full md:w-auto">
              <span className="text-sm text-muted-foreground whitespace-nowrap">Itens por página:</span>
              <Select 
                value={pageSize.toString()} 
                onValueChange={(value) => {
                  setPageSize(value === 'all' ? 'all' : parseInt(value))
                  setCurrentPage(1)
                }}
              >
                <SelectTrigger className="w-[80px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="all">Todos</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Sigla</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedApplications.length > 0 ? (
                  paginatedApplications.map((app) => (
                    <TableRow key={app.id}>
                      <TableCell className="font-medium">{app.name}</TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-semibold">{app.acronym.code}</span>
                          <span className="text-xs text-muted-foreground">{app.acronym.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>{app.type || 'N/A'}</TableCell>
                      <TableCell>{getStatusBadge(app.status)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => handleView(app)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          {isAdmin && (
                            <Button variant="ghost" size="icon" onClick={() => handleEdit(app)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                      Nenhuma aplicação encontrada.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {pageSize !== 'all' && totalPages > 1 && (
            <div className="mt-4">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious 
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                    />
                  </PaginationItem>
                  
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => {
                    // Lógica simples para não mostrar todas as páginas se forem muitas
                    if (
                      page === 1 || 
                      page === totalPages || 
                      (page >= currentPage - 1 && page <= currentPage + 1)
                    ) {
                      return (
                        <PaginationItem key={page}>
                          <PaginationLink 
                            isActive={currentPage === page}
                            onClick={() => setCurrentPage(page)}
                            className="cursor-pointer"
                          >
                            {page}
                          </PaginationLink>
                        </PaginationItem>
                      )
                    } else if (page === currentPage - 2 || page === currentPage + 2) {
                      return <PaginationEllipsis key={page} />
                    }
                    return null
                  })}

                  <PaginationItem>
                    <PaginationNext 
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog de Visualização */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Detalhes da Aplicação</DialogTitle>
            <DialogDescription>
              Informações detalhadas da aplicação {viewingApplication?.name}
            </DialogDescription>
          </DialogHeader>
          {viewingApplication && (
            <ScrollArea className="max-h-[60vh]">
              <div className="grid grid-cols-2 gap-4 py-4">
                <div className="space-y-1">
                  <Label className="text-muted-foreground">Nome</Label>
                  <p className="font-medium">{viewingApplication.name}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-muted-foreground">Sigla</Label>
                  <p className="font-medium">{viewingApplication.acronym.code} - {viewingApplication.acronym.name}</p>
                </div>
                <div className="col-span-2 space-y-1">
                  <Label className="text-muted-foreground">Descrição</Label>
                  <p className="text-sm">{viewingApplication.description || "Sem descrição"}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-muted-foreground">Tipo</Label>
                  <p className="font-medium">{viewingApplication.type || "N/A"}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-muted-foreground">Criticalidade</Label>
                  <p className="font-medium">{viewingApplication.criticality || "N/A"}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-muted-foreground">Domínio de Negócio</Label>
                  <p className="font-medium">{viewingApplication.businessDomain || "N/A"}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-muted-foreground">Contexto Delimitado</Label>
                  <p className="font-medium">{viewingApplication.boundedContext || "N/A"}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-muted-foreground">Versão Atual</Label>
                  <p className="font-medium">{viewingApplication.currentVersion || "N/A"}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-muted-foreground">Status</Label>
                  <div>{getStatusBadge(viewingApplication.status)}</div>
                </div>
              </div>
            </ScrollArea>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>Fechar</Button>
            {isAdmin && viewingApplication && (
              <Button onClick={() => {
                setIsDetailsOpen(false)
                handleEdit(viewingApplication)
              }}>
                Editar
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog de Edição */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Editar Aplicação</DialogTitle>
            <DialogDescription>
              Altere os dados da aplicação. Clique em salvar quando terminar.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdate}>
            {editingApplication && (
              <ScrollArea className="max-h-[60vh] pr-4">
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">Nome</Label>
                    <Input id="name" name="name" defaultValue={editingApplication.name} className="col-span-3" required />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="description" className="text-right">Descrição</Label>
                    <Textarea id="description" name="description" defaultValue={editingApplication.description || ""} className="col-span-3" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="type" className="text-right">Tipo</Label>
                    <Select name="type" defaultValue={editingApplication.type || ""}>
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Selecione o tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Frontend">Frontend</SelectItem>
                        <SelectItem value="Backend">Backend</SelectItem>
                        <SelectItem value="Fullstack">Fullstack</SelectItem>
                        <SelectItem value="Mobile">Mobile</SelectItem>
                        <SelectItem value="Service">Service</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="status" className="text-right">Status</Label>
                    <Select name="status" defaultValue={editingApplication.status || "Ativo"}>
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Selecione o status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Ativo">Ativo</SelectItem>
                        <SelectItem value="Inativo">Inativo</SelectItem>
                        <SelectItem value="Em Desenvolvimento">Em Desenvolvimento</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="criticality" className="text-right">Criticalidade</Label>
                    <Select name="criticality" defaultValue={editingApplication.criticality || ""}>
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Selecione a criticalidade" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Baixa">Baixa</SelectItem>
                        <SelectItem value="Média">Média</SelectItem>
                        <SelectItem value="Alta">Alta</SelectItem>
                        <SelectItem value="Crítica">Crítica</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="businessDomain" className="text-right">Domínio</Label>
                    <Input id="businessDomain" name="businessDomain" defaultValue={editingApplication.businessDomain || ""} className="col-span-3" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="boundedContext" className="text-right">Contexto</Label>
                    <Input id="boundedContext" name="boundedContext" defaultValue={editingApplication.boundedContext || ""} className="col-span-3" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="currentVersion" className="text-right">Versão</Label>
                    <Input id="currentVersion" name="currentVersion" defaultValue={editingApplication.currentVersion || ""} className="col-span-3" />
                  </div>
                </div>
              </ScrollArea>
            )}
            <DialogFooter className="mt-4">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Salvar alterações
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
