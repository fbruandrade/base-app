"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Pencil, Trash2, Loader2, X, Check, Info } from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { updateAcronym, AcronymUpdateData } from "../../_actions/acronym-actions"
import { listRoles } from "@/app/(protected)/acronym/_actions/team-actions"
import { getMyAcronymMembership, updateMyAcronymMembershipRole } from "@/app/(protected)/acronym/_actions/membership-actions"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { AcronymTeamsManager } from "./acronym-teams-manager"
import { useAuthz } from "@/hooks/use-authz"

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

type RoleOption = { id: string; key: string; name: string }

export function AcronymDetailView({ acronym: initialAcronym, isAdmin, isMember }: { acronym: Acronym, isAdmin: boolean, isMember: boolean }) {
  const router = useRouter()
  const authz = useAuthz(initialAcronym.id)
  const [acronym, setAcronym] = useState<Acronym>(initialAcronym)
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const canEditAcronym = isAdmin || (!authz.loading && authz.has("acronym.edit"))

  // Admin: permitir editar a própria associação (membership) nesta sigla
  const [myMembershipLoading, setMyMembershipLoading] = useState(false)
  const [membershipRoles, setMembershipRoles] = useState<RoleOption[]>([])
  const [myRoleId, setMyRoleId] = useState<string>("")
  const [myRoleLabel, setMyRoleLabel] = useState<string>("")
  const [savingMyMembership, setSavingMyMembership] = useState(false)
  const [formData, setFormData] = useState<Partial<AcronymUpdateData>>({
    code: initialAcronym.code,
    name: initialAcronym.name,
    identifier: initialAcronym.identifier || "",
    description: initialAcronym.description || "",
    status: initialAcronym.status || "",
    impact: initialAcronym.impact || "",
    categorization: initialAcronym.categorization || "",
    organization: initialAcronym.organization || "",
    type: initialAcronym.type || "",
    origin: initialAcronym.origin || "",
    implementationDate: initialAcronym.implementationDate ? new Date(initialAcronym.implementationDate) : undefined,
    company: initialAcronym.company || "",
    platform: initialAcronym.platform || "",
    family: initialAcronym.family || "",
    functionalities: initialAcronym.functionalities || "",
    sustainabilityTeam: initialAcronym.sustainabilityTeam.map(m => ({ username: m.username, name: m.name, phone: m.phone || undefined })),
    projectTeam: initialAcronym.projectTeam.map(m => ({ username: m.username, name: m.name, phone: m.phone || undefined })),
  })

  useEffect(() => {
    let cancelled = false

    async function load() {
      if (!isAdmin) return
      setMyMembershipLoading(true)
      try {
        const [roles, membership] = await Promise.all([
          listRoles(),
          getMyAcronymMembership(initialAcronym.id),
        ])

        if (cancelled) return

        const r = roles as any as RoleOption[]
        setMembershipRoles(r)

        const roleId = (membership as any)?.exists ? (membership as any).roleId : ""
        const roleLabel = (membership as any)?.exists
          ? `${(membership as any).roleName} (${(membership as any).roleKey})`
          : "Sem associação"
        setMyRoleLabel(roleLabel)

        if (roleId) {
          setMyRoleId(roleId)
        } else {
          const dev = r.find(x => x.key === "developer")
          if (dev) setMyRoleId(dev.id)
        }
      } catch (e: any) {
        if (!cancelled) toast.error(e?.message || "Falha ao carregar sua associação")
      } finally {
        if (!cancelled) setMyMembershipLoading(false)
      }
    }

    load()

    return () => {
      cancelled = true
    }
  }, [isAdmin, initialAcronym.id])

  const handleSaveMyMembership = async () => {
    if (!myRoleId) return
    setSavingMyMembership(true)
    try {
      await updateMyAcronymMembershipRole({
        acronymId: initialAcronym.id,
        roleId: myRoleId,
      })
      toast.success("Associação atualizada")
      router.refresh()
    } catch (e: any) {
      toast.error(e?.message || "Falha ao atualizar associação")
    } finally {
      setSavingMyMembership(false)
    }
  }

  const handleEditToggle = () => {
    if (isEditing) {
      // Cancelar edição: resetar formData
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
    }
    setIsEditing(!isEditing)
  }

  const handleSave = async () => {
    setIsLoading(true)
    try {
      const data = formData as AcronymUpdateData
      const updated = await updateAcronym(acronym.id, data)
      setAcronym(updated as any)
      setIsEditing(false)
      toast.success("Sigla atualizada com sucesso!")
      
      // Se o código mudou, precisamos redirecionar para a nova URL
      if (updated.code !== initialAcronym.code) {
        router.push(`/siglas/${updated.code}`)
      } else {
        router.refresh()
      }
    } catch (error) {
      toast.error("Erro ao salvar sigla. Verifique se o código já existe.")
      console.error(error)
    } finally {
      setIsLoading(false)
    }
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

  const addTeamMember = (team: 'sustainabilityTeam' | 'projectTeam') => {
    setFormData(prev => ({
      ...prev,
      [team]: [...(prev[team] || []), { username: "", name: "", phone: "" }]
    }))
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

  return (
    <div className="space-y-6">
      {/* Top Header com Botão de Voltar e Ações de Edição */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="icon" asChild disabled={isEditing}>
          <Link href="/acronym">
            <ArrowLeft size={20} />
          </Link>
        </Button>
        
        <div className="flex items-center gap-2">
          {!isEditing && (
            <Badge 
              variant={
                acronym.status === "Ativo" ? "default" : 
                acronym.status === "Inativo" ? "destructive" : 
                "secondary"
              }
              className={cn(
                "px-3 py-1 text-sm",
                acronym.status === "Ativo" && "bg-emerald-500 hover:bg-emerald-600",
                acronym.status === "Em Implantação" && "bg-blue-500 hover:bg-blue-600 text-white",
                acronym.status === "Suspenso" && "bg-amber-500 hover:bg-amber-600 text-white",
                acronym.status === "Descontinuado" && "bg-slate-500 hover:bg-slate-600 text-white"
              )}
            >
              {acronym.status || "Sem Status"}
            </Badge>
          )}
          {canEditAcronym && (
            <div className="flex items-center gap-2">
              {isEditing ? (
                <>
                  <Button variant="outline" className="gap-2" onClick={handleEditToggle} disabled={isLoading}>
                    <X size={16} />
                    Cancelar
                  </Button>
                  <Button className="gap-2" onClick={handleSave} disabled={isLoading}>
                    {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                    Salvar
                  </Button>
                </>
              ) : (
                <Button variant="outline" className="gap-2" onClick={handleEditToggle}>
                  <Pencil size={16} />
                  Editar
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Sidebar Esquerda */}
        <div className="md:col-span-1 space-y-4">
          <Card>
            <CardContent className="p-6">
              <div className="space-y-1 mb-6">
                <h2 className="text-2xl font-bold tracking-tight text-primary">{acronym.code}</h2>
                <p className="text-sm text-muted-foreground leading-tight">{acronym.name}</p>
              </div>

              <div className="space-y-2">
                <Button variant="default" className="w-full justify-start gap-2">
                  <Info size={18} />
                  Informações
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Conteúdo Principal Direita */}
        <div className="md:col-span-3">
          <Card>
              <CardHeader className="p-0 border-b">
                <Tabs defaultValue="geral" className="w-full">
                  <div className="px-6 pt-4">
                    <TabsList className="w-full justify-start rounded-none bg-transparent h-auto p-0 gap-6">
                      <TabsTrigger value="geral" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 py-2 shadow-none">Geral</TabsTrigger>
                      <TabsTrigger value="atributos" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 py-2 shadow-none">Atributos Padrão</TabsTrigger>
                      <TabsTrigger value="equipes" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 py-2 shadow-none">Equipes</TabsTrigger>
                    </TabsList>
                  </div>

                  <CardContent className="p-6">
                    <TabsContent value="geral" className="mt-0 space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label className="text-muted-foreground">Sigla</Label>
                          {isEditing ? (
                            <Input 
                              value={formData.code} 
                              onChange={(e) => setFormData(prev => ({ ...prev, code: e.target.value.toUpperCase() }))}
                              placeholder="Ex: IDP"
                            />
                          ) : (
                            <div className="p-3 border rounded-md bg-muted/20 font-medium">{acronym.code}</div>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label className="text-muted-foreground">Identificador (Nome por extenso)</Label>
                          {isEditing ? (
                            <Input 
                              value={formData.name} 
                              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                              placeholder="Ex: Internal Developer Portal"
                            />
                          ) : (
                            <div className="p-3 border rounded-md bg-muted/20 font-medium">{acronym.name}</div>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label className="text-muted-foreground">Status</Label>
                          {isEditing ? (
                            <Select 
                              value={formData.status} 
                              onValueChange={(value) => setFormData(prev => ({ ...prev, status: value }))}
                            >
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
                          ) : (
                            <div className="p-3 border rounded-md bg-muted/20">{acronym.status || "-"}</div>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label className="text-muted-foreground">Impacto</Label>
                          {isEditing ? (
                            <Select 
                              value={formData.impact} 
                              onValueChange={(value) => setFormData(prev => ({ ...prev, impact: value }))}
                            >
                              <SelectTrigger>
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
                          ) : (
                            <div className="p-3 border rounded-md bg-muted/20">{acronym.impact || "-"}</div>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-muted-foreground">Descrição</Label>
                        {isEditing ? (
                          <Textarea 
                            value={formData.description} 
                            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                            placeholder="Breve descrição da sigla"
                            className="min-h-25"
                          />
                        ) : (
                          <div className="p-3 border rounded-md bg-muted/20 whitespace-pre-wrap">{acronym.description || "Nenhuma descrição fornecida."}</div>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label className="text-muted-foreground">Categorização</Label>
                          {isEditing ? (
                            <Select 
                              value={formData.categorization} 
                              onValueChange={(value) => setFormData(prev => ({ ...prev, categorization: value }))}
                            >
                              <SelectTrigger>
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
                          ) : (
                            <div className="p-3 border rounded-md bg-muted/20">{acronym.categorization || "-"}</div>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label className="text-muted-foreground">Organização</Label>
                          {isEditing ? (
                            <Select 
                              value={formData.organization} 
                              onValueChange={(value) => setFormData(prev => ({ ...prev, organization: value }))}
                            >
                              <SelectTrigger>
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
                          ) : (
                            <div className="p-3 border rounded-md bg-muted/20">{acronym.organization || "-"}</div>
                          )}
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="atributos" className="mt-0 space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label className="text-muted-foreground">Tipo</Label>
                          {isEditing ? (
                            <Select 
                              value={formData.type} 
                              onValueChange={(value) => setFormData(prev => ({ ...prev, type: value }))}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione o tipo" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Sistema">Sistema</SelectItem>
                                <SelectItem value="Produto">Produto</SelectItem>
                                <SelectItem value="Area">Área</SelectItem>
                                <SelectItem value="Sistema/Produto">Sistema/Produto</SelectItem>
                              </SelectContent>
                            </Select>
                          ) : (
                            <div className="p-3 border rounded-md bg-muted/20">{acronym.type || "-"}</div>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label className="text-muted-foreground">Origem</Label>
                          {isEditing ? (
                            <Select 
                              value={formData.origin} 
                              onValueChange={(value) => setFormData(prev => ({ ...prev, origin: value }))}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione a origem" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Interna">Interna</SelectItem>
                                <SelectItem value="Externa">Externa</SelectItem>
                                <SelectItem value="Legado">Legado</SelectItem>
                                <SelectItem value="Adquirido">Adquirido</SelectItem>
                              </SelectContent>
                            </Select>
                          ) : (
                            <div className="p-3 border rounded-md bg-muted/20">{acronym.origin || "-"}</div>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label className="text-muted-foreground">Data Implantação</Label>
                          {isEditing ? (
                            <Input 
                              type="date"
                              value={formData.implementationDate ? new Date(formData.implementationDate).toISOString().split('T')[0] : ""}
                              onChange={(e) => setFormData(prev => ({ ...prev, implementationDate: e.target.value ? new Date(e.target.value) : undefined }))}
                            />
                          ) : (
                            <div className="p-3 border rounded-md bg-muted/20">
                              {acronym.implementationDate ? new Date(acronym.implementationDate).toLocaleDateString('pt-BR') : "-"}
                            </div>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label className="text-muted-foreground">Empresa</Label>
                          {isEditing ? (
                            <Input 
                              value={formData.company} 
                              onChange={(e) => setFormData(prev => ({ ...prev, company: e.target.value }))}
                            />
                          ) : (
                            <div className="p-3 border rounded-md bg-muted/20">{acronym.company || "-"}</div>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label className="text-muted-foreground">Plataforma</Label>
                          {isEditing ? (
                            <Select 
                              value={formData.platform} 
                              onValueChange={(value) => setFormData(prev => ({ ...prev, platform: value }))}
                            >
                              <SelectTrigger>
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
                          ) : (
                            <div className="p-3 border rounded-md bg-muted/20">{acronym.platform || "-"}</div>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label className="text-muted-foreground">Família (Endevor)</Label>
                          {isEditing ? (
                            <Input 
                              value={formData.family} 
                              onChange={(e) => setFormData(prev => ({ ...prev, family: e.target.value }))}
                            />
                          ) : (
                            <div className="p-3 border rounded-md bg-muted/20">{acronym.family || "-"}</div>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-muted-foreground">Funcionalidades</Label>
                        {isEditing ? (
                          <Textarea 
                            value={formData.functionalities} 
                            onChange={(e) => setFormData(prev => ({ ...prev, functionalities: e.target.value }))}
                            placeholder="Descreva as funcionalidades"
                            className="min-h-25"
                          />
                        ) : (
                          <div className="p-3 border rounded-md bg-muted/20 whitespace-pre-wrap">{acronym.functionalities || "-"}</div>
                        )}
                      </div>
                    </TabsContent>

                    <TabsContent value="equipes" className="mt-0 space-y-8">
                      {isAdmin && (
                        <Card className="border-primary/20">
                          <CardHeader>
                            <CardTitle className="text-base">Minha associação nesta sigla</CardTitle>
                            <CardDescription>
                              Como administrador global, você pode ajustar o seu perfil (role) no contexto desta sigla.
                            </CardDescription>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="text-sm text-muted-foreground">
                              Atual: <span className="font-medium text-foreground">{myRoleLabel}</span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3 items-end">
                              <div className="space-y-2">
                                <Label>Perfil na sigla</Label>
                                <Select value={myRoleId} onValueChange={setMyRoleId}>
                                  <SelectTrigger disabled={myMembershipLoading || savingMyMembership}>
                                    <SelectValue placeholder="Selecione um perfil" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {membershipRoles.map((r) => (
                                      <SelectItem key={r.id} value={r.id}>
                                        {r.name} ({r.key})
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>

                              <Button
                                type="button"
                                onClick={handleSaveMyMembership}
                                disabled={!myRoleId || myMembershipLoading || savingMyMembership}
                                className="gap-2"
                              >
                                {savingMyMembership ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                                Salvar
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      <AcronymTeamsManager acronymId={acronym.id} />

                      <div className="space-y-4">
                        <div className="flex items-center justify-between border-b pb-2">
                          <h4 className="text-sm font-semibold">Equipe de Sustentação</h4>
                          {isEditing && (
                            <Button type="button" variant="outline" size="sm" onClick={() => addTeamMember('sustainabilityTeam')}>
                              Adicionar Membro
                            </Button>
                          )}
                        </div>
                        {isEditing ? (
                          <div className="space-y-3">
                            {formData.sustainabilityTeam?.map((member, index) => (
                              <div key={index} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 items-end border p-3 rounded-lg bg-muted/30">
                                <div className="grid gap-1">
                                  <Label className="text-[10px] uppercase">Usuário</Label>
                                  <Input
                                    value={member.username}
                                    onChange={(e) => updateTeamMember('sustainabilityTeam', index, 'username', e.target.value)}
                                    placeholder="F123456"
                                    className="h-8"
                                  />
                                </div>
                                <div className="grid gap-1">
                                  <Label className="text-[10px] uppercase">Nome</Label>
                                  <Input
                                    value={member.name}
                                    onChange={(e) => updateTeamMember('sustainabilityTeam', index, 'name', e.target.value)}
                                    placeholder="Nome completo"
                                    className="h-8"
                                  />
                                </div>
                                <div className="grid gap-1">
                                  <Label className="text-[10px] uppercase">Telefone</Label>
                                  <Input
                                    value={member.phone || ""}
                                    onChange={(e) => updateTeamMember('sustainabilityTeam', index, 'phone', e.target.value)}
                                    placeholder="(11) ..."
                                    className="h-8"
                                  />
                                </div>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => removeTeamMember('sustainabilityTeam', index)}
                                  className="h-8 w-8 text-destructive"
                                >
                                  <Trash2 size={14} />
                                </Button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          acronym.sustainabilityTeam.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                              {acronym.sustainabilityTeam.map((member, index) => (
                                <div key={index} className="flex flex-col p-3 border rounded-lg bg-muted/10 space-y-1">
                                  <span className="text-xs font-bold text-primary">{member.username}</span>
                                  <span className="text-sm font-medium">{member.name}</span>
                                  <span className="text-xs text-muted-foreground">{member.phone || "Sem telefone"}</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-sm text-muted-foreground italic">Nenhum membro registrado.</p>
                          )
                        )}
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center justify-between border-b pb-2">
                          <h4 className="text-sm font-semibold">Equipe de Projeto</h4>
                          {isEditing && (
                            <Button type="button" variant="outline" size="sm" onClick={() => addTeamMember('projectTeam')}>
                              Adicionar Membro
                            </Button>
                          )}
                        </div>
                        {isEditing ? (
                          <div className="space-y-3">
                            {formData.projectTeam?.map((member, index) => (
                              <div key={index} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 items-end border p-3 rounded-lg bg-muted/30">
                                <div className="grid gap-1">
                                  <Label className="text-[10px] uppercase">Usuário</Label>
                                  <Input
                                    value={member.username}
                                    onChange={(e) => updateTeamMember('projectTeam', index, 'username', e.target.value)}
                                    placeholder="F123456"
                                    className="h-8"
                                  />
                                </div>
                                <div className="grid gap-1">
                                  <Label className="text-[10px] uppercase">Nome</Label>
                                  <Input
                                    value={member.name}
                                    onChange={(e) => updateTeamMember('projectTeam', index, 'name', e.target.value)}
                                    placeholder="Nome completo"
                                    className="h-8"
                                  />
                                </div>
                                <div className="grid gap-1">
                                  <Label className="text-[10px] uppercase">Telefone</Label>
                                  <Input
                                    value={member.phone || ""}
                                    onChange={(e) => updateTeamMember('projectTeam', index, 'phone', e.target.value)}
                                    placeholder="(11) ..."
                                    className="h-8"
                                  />
                                </div>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => removeTeamMember('projectTeam', index)}
                                  className="h-8 w-8 text-destructive"
                                >
                                  <Trash2 size={14} />
                                </Button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          acronym.projectTeam.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                              {acronym.projectTeam.map((member, index) => (
                                <div key={index} className="flex flex-col p-3 border rounded-lg bg-muted/10 space-y-1">
                                  <span className="text-xs font-bold text-primary">{member.username}</span>
                                  <span className="text-sm font-medium">{member.name}</span>
                                  <span className="text-xs text-muted-foreground">{member.phone || "Sem telefone"}</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-sm text-muted-foreground italic">Nenhum membro registrado.</p>
                          )
                        )}
                      </div>
                    </TabsContent>
                  </CardContent>
                </Tabs>
              </CardHeader>
            </Card>
        </div>
      </div>
    </div>
  )
}
