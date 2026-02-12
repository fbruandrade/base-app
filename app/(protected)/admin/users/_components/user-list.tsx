"use client"

import { useState, useEffect, useCallback } from "react"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { 
  MoreHorizontal, 
  Shield, 
  ShieldOff, 
  UserX, 
  UserCheck, 
  Trash2, 
  Search,
  UserPlus,
  Loader2,
  Ghost,
  ChevronLeft,
  ChevronRight
} from "lucide-react"
import { listUsers, banUser, unbanUser, setRole, removeUser } from "../../_actions/user-actions"
import { toast } from "sonner"
import { authClient } from "@/lib/auth-client"

import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { signUp } from "@/lib/auth-client"
import { GLOBAL_ROLE_ORDER, getGlobalRoleLabel } from "@/lib/global-roles"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

export function UserList() {
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [total, setTotal] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false)
  const [inviteData, setInviteData] = useState({
    name: "",
    email: "",
    password: "",
    role: "standard_user" as any
  })
  const [isInviting, setIsInviting] = useState(false)

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    try {
      const result = await listUsers({
        limit: pageSize === -1 ? 9999 : pageSize,
        offset: pageSize === -1 ? 0 : (currentPage - 1) * pageSize,
        searchValue: searchTerm,
        searchField: searchTerm ? "email" : undefined,
        searchOperator: "contains"
      })
      setUsers(result.users)
      setTotal(result.total)
    } catch (error: any) {
      toast.error("Erro ao carregar usuários: " + error.message)
    } finally {
      setLoading(false)
    }
  }, [searchTerm, currentPage, pageSize])

  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, pageSize])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsInviting(true)
    try {
      // Usando signUp para criar um usuário. 
      // Em um cenário real, o plugin admin pode ter um método específico de criação/convite.
      // Better-auth admin.createUser é o ideal se disponível.
      
      const { data, error } = await authClient.admin.createUser({
        email: inviteData.email,
        password: inviteData.password,
        name: inviteData.name,
        role: inviteData.role
      })

      if (error) {
        toast.error(error.message || "Erro ao criar usuário")
      } else {
        toast.success("Usuário criado com sucesso")
        setIsInviteModalOpen(false)
        setInviteData({ name: "", email: "", password: "", role: "standard_user" })
        fetchUsers()
      }
    } catch (error: any) {
      toast.error("Erro ao criar usuário: " + error.message)
    } finally {
      setIsInviting(false)
    }
  }

  const handleBan = async (userId: string, isBanned: boolean) => {
    try {
      if (isBanned) {
        await unbanUser(userId)
        toast.success("Usuário desbanido com sucesso")
      } else {
        await banUser(userId, "Violação dos termos")
        toast.success("Usuário banido com sucesso")
      }
      fetchUsers()
    } catch (error: any) {
      toast.error("Erro ao alterar status de banimento: " + error.message)
    }
  }

  const handleToggleRole = async (userId: string, currentRole: string) => {
    const newRole = currentRole === "admin" ? "standard_user" : "admin"
    try {
      await setRole(userId, newRole)
      toast.success(`Papel alterado para ${getGlobalRoleLabel(newRole)}`)
      fetchUsers()
    } catch (error: any) {
      toast.error("Erro ao alterar papel: " + error.message)
    }
  }

  const handleDelete = async (userId: string) => {
    if (!confirm("Tem certeza que deseja remover este usuário?")) return
    try {
      await removeUser(userId)
      toast.success("Usuário removido com sucesso")
      fetchUsers()
    } catch (error: any) {
      toast.error("Erro ao remover usuário: " + error.message)
    }
  }

  const handleImpersonate = async (userId: string) => {
    try {
      const client = authClient as any
      await client.admin.impersonateUser({
        userId
      })
      toast.success("Personificação iniciada")
      window.location.href = "/dashboard"
    } catch (error: any) {
      toast.error("Erro ao iniciar personificação: " + error.message)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por e-mail..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Dialog open={isInviteModalOpen} onOpenChange={setIsInviteModalOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <UserPlus size={16} />
              Criar Usuário
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Criar Novo Usuário</DialogTitle>
              <DialogDescription>
                Preencha os dados abaixo para cadastrar um novo usuário diretamente.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleInvite} className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome Completo</Label>
                <Input 
                  id="name" 
                  placeholder="Ex: João Silva" 
                  value={inviteData.name}
                  onChange={(e) => setInviteData(prev => ({ ...prev, name: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">E-mail</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="email@empresa.com" 
                  value={inviteData.email}
                  onChange={(e) => setInviteData(prev => ({ ...prev, email: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Senha Inicial</Label>
                <Input 
                  id="password" 
                  type="password" 
                  placeholder="Senha forte" 
                  value={inviteData.password}
                  onChange={(e) => setInviteData(prev => ({ ...prev, password: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Papel (Role)</Label>
                <Select 
                  value={inviteData.role} 
                  onValueChange={(val) => setInviteData(prev => ({ ...prev, role: val }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o papel" />
                  </SelectTrigger>
                  <SelectContent>
                    {GLOBAL_ROLE_ORDER.map((roleKey) => (
                      <SelectItem key={roleKey} value={roleKey}>
                        {getGlobalRoleLabel(roleKey)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter className="pt-4">
                <Button type="button" variant="outline" onClick={() => setIsInviteModalOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={isInviting}>
                  {isInviting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Criar Usuário
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[250px]">Usuário</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Papel</TableHead>
              <TableHead className="hidden md:table-cell">Criado em</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    <span>Carregando usuários...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  Nenhum usuário encontrado.
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={user.image} />
                        <AvatarFallback>{user.name?.charAt(0) || "U"}</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="font-medium">{user.name}</span>
                        <span className="text-xs text-muted-foreground">{user.email}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {user.banned ? (
                      <Badge variant="destructive">Banido</Badge>
                    ) : (
                      <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20">Ativo</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="capitalize">
                      {getGlobalRoleLabel(user.role)}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-muted-foreground text-sm">
                    {new Date(user.createdAt).toLocaleDateString('pt-BR')}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Ações</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => handleImpersonate(user.id)}>
                          <Ghost className="mr-2 h-4 w-4" />
                          Impersonate
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleToggleRole(user.id, user.role)}>
                          {user.role === "admin" ? (
                            <><ShieldOff className="mr-2 h-4 w-4" /> Remover Admin</>
                          ) : (
                            <><Shield className="mr-2 h-4 w-4" /> Tornar Admin</>
                          )}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          className={user.banned ? "text-green-600" : "text-destructive"}
                          onClick={() => handleBan(user.id, user.banned)}
                        >
                          {user.banned ? (
                            <><UserCheck className="mr-2 h-4 w-4" /> Desbanir</>
                          ) : (
                            <><UserX className="mr-2 h-4 w-4" /> Banir Usuário</>
                          )}
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(user.id)}>
                          <Trash2 className="mr-2 h-4 w-4" />
                          Excluir Conta
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {!loading && total > 0 && (
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 py-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Mostrar</span>
            <Select 
              value={pageSize.toString()} 
              onValueChange={(val) => setPageSize(parseInt(val))}
            >
              <SelectTrigger className="h-8 w-22">
                <SelectValue placeholder={pageSize.toString()} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
                <SelectItem value="-1">Todos</SelectItem>
              </SelectContent>
            </Select>
            <span>usuários por página</span>
            <span className="ml-4">Total: {total}</span>
          </div>

          {pageSize !== -1 && total > pageSize && (
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    className="gap-1"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Anterior</span>
                  </Button>
                </PaginationItem>
                
                {Array.from({ length: Math.ceil(total / pageSize) }, (_, i) => i + 1)
                  .filter(page => {
                    // Mostrar a primeira, a última, a atual e as adjacentes
                    const totalPages = Math.ceil(total / pageSize);
                    return (
                      page === 1 ||
                      page === totalPages ||
                      (page >= currentPage - 1 && page <= currentPage + 1)
                    );
                  })
                  .map((page, index, array) => {
                    const totalPages = Math.ceil(total / pageSize);
                    const elements = [];
                    
                    // Adicionar elipses
                    if (index > 0 && page - array[index - 1] > 1) {
                      elements.push(
                        <PaginationItem key={`ellipsis-${page}`}>
                          <PaginationEllipsis />
                        </PaginationItem>
                      );
                    }
                    
                    elements.push(
                      <PaginationItem key={page}>
                        <PaginationLink
                          isActive={currentPage === page}
                          onClick={() => setCurrentPage(page)}
                          className="cursor-pointer"
                        >
                          {page}
                        </PaginationLink>
                      </PaginationItem>
                    );
                    
                    return elements;
                  })}

                <PaginationItem>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.min(Math.ceil(total / pageSize), prev + 1))}
                    disabled={currentPage === Math.ceil(total / pageSize)}
                    className="gap-1"
                  >
                    <span>Próximo</span>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </div>
      )}
    </div>
  )
}
