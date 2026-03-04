"use client"

import { cn } from "@/lib/utils"
import React, { useState } from "react"
import { Plus, Pencil, Trash2, Search, ExternalLink, FolderKanban } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { toast } from "sonner"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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
import { deleteProject } from "../_actions/project-actions"
import { useSession } from "@/lib/auth-client"
import { Visibility } from "@prisma/client"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import Link from "next/link"

interface Project {
  id: string
  name: string
  slug: string
  description: string | null
  visibility: Visibility
  status: string | null
  repoUrl: string | null
  repoProvider: string | null
  acronyms: {
    id: string
    code: string
    name: string
  }[]
  _count?: {
    members: number
    applications: number
  }
}

interface ProjectManagerProps {
  initialProjects: Project[]
}

export function ProjectManager({ initialProjects }: ProjectManagerProps) {
  const { data: session } = useSession()
  const isAdmin = session?.user?.role === "admin"
  const router = useRouter()
  
  const [projects, setProjects] = useState<Project[]>(initialProjects)
  const [searchTerm, setSearchTerm] = useState("")
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState<number | 'all'>(10)

  const filteredProjects = projects.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.slug.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.acronyms.some(a => a.code.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  // Pagination logic
  const totalItems = filteredProjects.length
  const totalPages = pageSize === 'all' ? 1 : Math.ceil(totalItems / (pageSize as number))
  const paginatedProjects = pageSize === 'all' 
    ? filteredProjects 
    : filteredProjects.slice((currentPage - 1) * (pageSize as number), currentPage * (pageSize as number))

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, pageSize])

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir este projeto?")) return
    
    try {
      await deleteProject(id)
      setProjects(projects.filter(p => p.id !== id))
      toast.success("Projeto excluído com sucesso")
    } catch (error: any) {
      toast.error(error.message || "Erro ao excluir projeto")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Cadastro de Projetos</h1>
          <p className="text-muted-foreground">
            Gerencie e visualize todos os projetos da organização.
          </p>
        </div>
        {isAdmin && (
          <Button asChild className="gap-2">
            <Link href="/projects/new">
              <Plus size={18} />
              Novo Projeto
            </Link>
          </Button>
        )}
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <CardTitle>Projetos Cadastrados</CardTitle>
            <div className="flex flex-col sm:flex-row items-center gap-2 w-full md:w-auto">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Pesquisar projetos..."
                  className="pl-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>
          <CardDescription>
            Total de {totalItems} projetos encontrados.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Projeto</TableHead>
                  <TableHead>Siglas</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Visibilidade</TableHead>
                  <TableHead>Aplicações</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedProjects.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      Nenhum projeto encontrado.
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedProjects.map((project) => (
                    <TableRow key={project.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">{project.name}</span>
                          <span className="text-xs text-muted-foreground">{project.slug}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {project.acronyms.map((acronym) => (
                            <Badge key={acronym.id} variant="outline">{acronym.code}</Badge>
                          ))}
                          {project.acronyms.length === 0 && (
                            <span className="text-xs text-muted-foreground">Nenhuma</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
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
                      </TableCell>
                      <TableCell>
                        <Badge variant={project.visibility === 'PRIVATE' ? 'destructive' : 'secondary'}>
                          {project.visibility}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {project._count?.applications || 0}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {isAdmin && (
                            <>
                              <Button
                                variant="ghost"
                                size="icon"
                                asChild
                              >
                                <Link href={`/projects/${project.slug}/edit`}>
                                  <Pencil className="h-4 w-4" />
                                </Link>
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDelete(project.id)}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </>
                          )}
                          <Button variant="ghost" size="icon" asChild title="Ver detalhes">
                             <Link href={`/projects/${project.slug}`}>
                                <ExternalLink className="h-4 w-4" />
                             </Link>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {totalItems > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4 pt-4 border-t">
              <div className="flex items-center gap-2 text-sm text-muted-foreground order-2 sm:order-1">
                <span>Mostrar</span>
                {mounted ? (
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
                ) : (
                  <div className="w-[100px] h-8 border rounded-md" />
                )}
                <span>registros por página</span>
              </div>

              <div className="text-sm text-muted-foreground order-1 sm:order-2">
                Mostrando {pageSize === 'all' ? 1 : (currentPage - 1) * (pageSize as number) + 1} a {
                  pageSize === 'all' 
                    ? totalItems 
                    : Math.min(currentPage * (pageSize as number), totalItems)
                } de {totalItems} registros
              </div>

              {pageSize !== 'all' && totalPages > 1 && (
                <Pagination className="w-auto mx-0 order-3">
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

    </div>
  )
}
