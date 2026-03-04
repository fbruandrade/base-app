"use client"

import React, { useState, useEffect } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { toast } from "sonner"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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
import { cn } from "@/lib/utils"
import { Acronym, AcronymFormData } from "./acronym-types"
import { AcronymFilter } from "./acronym-filter"
import { AcronymTable } from "./acronym-table"
import { AcronymDialog } from "./acronym-dialog"

interface AcronymManagerProps {
  initialAcronyms: Acronym[]
  initialSession?: any
}

export function AcronymManager({ initialAcronyms, initialSession }: AcronymManagerProps) {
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

  // Form states
  const [formData, setFormData] = useState<AcronymFormData>({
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
  })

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

  const filteredAcronyms = acronyms.filter((a) => {
    const matchesSearch =
      a.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.name.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter.length === 0 || (a.status && statusFilter.includes(a.status))
    
    return matchesSearch && matchesStatus
  })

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
            <AcronymFilter 
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
            />
          </div>
          <CardDescription>
            Total de {filteredAcronyms.length} siglas encontradas.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AcronymTable 
            acronyms={paginatedAcronyms}
            isAdmin={isAdmin}
            onEdit={handleOpenDialog}
            onDelete={handleDelete}
          />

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

      <AcronymDialog 
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        editingAcronym={editingAcronym}
        isReadOnly={isReadOnly}
        setIsReadOnly={setIsReadOnly}
        isAdmin={isAdmin}
        isLoading={isLoading}
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
