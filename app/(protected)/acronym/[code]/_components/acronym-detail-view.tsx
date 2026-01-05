"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ArrowLeft, Pencil, Trash2, Plus, Loader2, X, Check, Info, Box } from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog"
import { updateAcronym, AcronymUpdateData, createApplication } from "../../_actions/acronym-actions"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

interface TeamMember {
  username: string
  name: string
  phone?: string | null
}

interface Application {
  id: string
  name: string
  description: string | null
  acronymId: string
  businessDomain: string | null
  boundedContext: string | null
  type: string | null
  criticality: string | null
  status: string | null
  currentVersion: string | null
  createdAt: Date

  environments?: {
    id: string;
    deployedVersion: string | null;
    lastDeployAt: Date | null;
    environment: {
      name: string;
    };
  }[];

  ownership?: {
    techLead: string | null;
    productOwner: string | null;
    sla: string | null;
    slo: string | null;
    sli: string | null;
    team: {
      name: string;
      contactChannel: string | null;
      onCallInfo: string | null;
    };
  } | null;

  architecture?: {
    architectureType: string | null;
    runtime: string | null;
    language: string | null;
    framework: string | null;
    stack: string | null;
  } | null;

  diagrams?: {
    type: string | null;
    url: string;
  }[];

  dependencies?: {
    dependencyType: string | null;
    name: string;
    description: string | null;
  }[];

  infra?: {
    platform: string | null;
    cloudProvider: string | null;
    region: string | null;
    cluster: string | null;
    namespace: string | null;
    cpuRequest: string | null;
    cpuLimit: string | null;
    memoryRequest: string | null;
    memoryLimit: string | null;
    autoscalingType: string | null;
    costEstimate: string | null;
    rpo: string | null;
    rto: string | null;
  } | null;

  security?: {
    dataClassification: string | null;
    authenticationType: string | null;
    authorizationType: string | null;
    identityProvider: string | null;
    lastSecurityReview: Date | null;
  } | null;

  compliance?: {
    standard: string;
    status: string;
  }[];

  apis?: {
    type: string | null;
    contractUrl: string | null;
    version: string | null;
    rateLimit: string | null;
  }[];

  integrations?: {
    broker: string | null;
    topic: string | null;
    direction: string | null;
  }[];

  cicd?: {
    repoUrl: string | null;
    pipelineUrl: string | null;
    deployStrategy: string | null;
    testTypes: string | null;
    coverage: string | null;
    qualityGate: string | null;
    featureFlags: string | null;
  } | null;

  observability?: {
    logsUrl: string | null;
    metricsUrl: string | null;
    tracingUrl: string | null;
    dashboardUrl: string | null;
  } | null;

  docs?: {
    type: string | null;
    url: string;
  }[];

  metrics?: {
    mttr: string | null;
    deployFrequency: string | null;
    leadTime: string | null;
    changeFailureRate: string | null;
    reliabilityScore: string | null;
    devopsMaturity: string | null;
  } | null;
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
  applications: Application[]
}

export function AcronymDetailView({ acronym: initialAcronym, isAdmin, isMember }: { acronym: Acronym, isAdmin: boolean, isMember: boolean }) {
  const router = useRouter()
  const [acronym, setAcronym] = useState<Acronym>(initialAcronym)
  const [activeSection, setActiveSection] = useState<'info' | 'applications'>('info')
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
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

  const [isAppModalOpen, setIsAppModalOpen] = useState(false)
  const [newAppData, setNewAppData] = useState<Record<string, any>>({
    name: "",
    description: "",
    type: "",
    tower: "",
    businessDomain: "",
    criticality: "",
    version: "",
    availableEnvs: [],
    responsibleTeam: "",
    techLead: "",
    productOwner: "",
    teamContact: "",
    onCallSchedule: "",
    slaInfo: "",
    techStack: "",
    language: "",
    framework: "",
    runtime: "",
    architecture: "",
    platform: "",
    namespace: "",
    cloudProvider: "",
    scalingType: "",
    secretsManager: "",
    costs: "",
    backupDR: "",
    dataClassification: "",
    authentication: "",
    authorization: "",
    identityProvider: "",
    tlsCertificates: "",
    vulnerabilities: "",
    compliance: "",
    apiExposed: "",
    graphqlSchema: "",
    eventsPublished: "",
    eventsConsumed: "",
    apiRateLimits: "",
    repository: "",
    pipeline: "",
    deployStrategy: "",
    qualityGate: "",
    featureFlags: "",
    logsLink: "",
    metricsLink: "",
    tracingLink: "",
    dashboards: "",
    runbook: "",
    readmeLink: "",
    wikiLink: "",
    onboardingGuide: "",
    roadmap: "",
    strategicDependence: "",
    knownRisks: "",
    evolutionPlan: "",
    retirementPlan: "",
    devopsMaturity: "",
  })

  const resetNewAppData = () => {
    setNewAppData({
      name: "",
      description: "",
      type: "",
      tower: "",
      businessDomain: "",
      criticality: "",
      version: "",
      availableEnvs: [],
      responsibleTeam: "",
      techLead: "",
      productOwner: "",
      teamContact: "",
      onCallSchedule: "",
      slaInfo: "",
      techStack: "",
      language: "",
      framework: "",
      runtime: "",
      architecture: "",
      platform: "",
      namespace: "",
      cloudProvider: "",
      scalingType: "",
      secretsManager: "",
      costs: "",
      backupDR: "",
      dataClassification: "",
      authentication: "",
      authorization: "",
      identityProvider: "",
      tlsCertificates: "",
      vulnerabilities: "",
      compliance: "",
      apiExposed: "",
      graphqlSchema: "",
      eventsPublished: "",
      eventsConsumed: "",
      apiRateLimits: "",
      repository: "",
      pipeline: "",
      deployStrategy: "",
      qualityGate: "",
      featureFlags: "",
      logsLink: "",
      metricsLink: "",
      tracingLink: "",
      dashboards: "",
      runbook: "",
      readmeLink: "",
      wikiLink: "",
      onboardingGuide: "",
      roadmap: "",
      strategicDependence: "",
      knownRisks: "",
      evolutionPlan: "",
      retirementPlan: "",
      devopsMaturity: "",
    })
  }

  const handleCreateApp = async () => {
    if (!newAppData.name) {
      toast.error("O nome da aplicação é obrigatório.")
      return
    }

    setIsLoading(true)
    try {
      // Mapear os dados planos do formulário para a estrutura aninhada esperada pelo novo createApplication
      const formattedData: any = {
        name: newAppData.name,
        description: newAppData.description,
        acronymId: acronym.id,
        businessDomain: newAppData.businessDomain,
        type: newAppData.type,
        criticality: newAppData.criticality,
        status: newAppData.status || "Ativo",
        currentVersion: newAppData.version,

        // Ownership
        ownership: {
          teamName: newAppData.responsibleTeam || "Equipe Padrão",
          techLead: newAppData.techLead,
          productOwner: newAppData.productOwner,
          contactChannel: newAppData.teamContact,
          onCallInfo: newAppData.onCallSchedule,
          sla: newAppData.slaInfo,
        },

        // Architecture
        architecture: {
          stack: newAppData.techStack,
          language: newAppData.language,
          framework: newAppData.framework,
          runtime: newAppData.runtime,
          architectureType: newAppData.architecture,
        },

        // Diagrams
        ...(newAppData.diagrams && {
          diagrams: [{ url: newAppData.diagrams, type: "Architecture" }]
        }),

        // Infra
        infra: {
          platform: newAppData.platform,
          namespace: newAppData.namespace,
          cloudProvider: newAppData.cloudProvider,
          autoscalingType: newAppData.scalingType,
          costEstimate: newAppData.costs,
          rpo: newAppData.backupDR, // Simplificação
        },

        // Security
        security: {
          dataClassification: newAppData.dataClassification,
          authenticationType: newAppData.authentication,
          authorizationType: newAppData.authorization,
          identityProvider: newAppData.identityProvider,
          lastSecurityReview: newAppData.lastSecurityReview,
        },

        // Compliance
        ...(newAppData.compliance && {
          compliance: [{ standard: newAppData.compliance, status: "Check" }]
        }),

        // APIs
        apis: [{
          contractUrl: newAppData.apiExposed,
          type: "REST",
          rateLimit: newAppData.apiRateLimits
        }],

        // CI/CD
        cicd: {
          repoUrl: newAppData.repository,
          pipelineUrl: newAppData.pipeline,
          deployStrategy: newAppData.deployStrategy,
          qualityGate: newAppData.qualityGate,
          featureFlags: newAppData.featureFlags,
        },

        // Observability
        observability: {
          logsUrl: newAppData.logsLink,
          metricsUrl: newAppData.metricsLink,
          tracingUrl: newAppData.tracingLink,
          dashboardUrl: newAppData.dashboards,
        },

        // Docs
        docs: [
          ...(newAppData.readmeLink ? [{ url: newAppData.readmeLink, type: "README" }] : []),
          ...(newAppData.wikiLink ? [{ url: newAppData.wikiLink, type: "Wiki" }] : []),
          ...(newAppData.onboardingGuide ? [{ url: newAppData.onboardingGuide, type: "Onboarding" }] : []),
        ],

        // Metrics
        metrics: {
          devopsMaturity: newAppData.devopsMaturity,
          reliabilityScore: newAppData.reliabilityScore?.toString(),
        },

        // Environments
        environments: (newAppData.availableEnvs || []).map((envName: string) => ({
          name: envName
        }))
      }

      await createApplication(formattedData)
      toast.success("Aplicação adicionada com sucesso!")
      setIsAppModalOpen(false)
      resetNewAppData()
      router.refresh()
    } catch (error) {
      toast.error("Erro ao adicionar aplicação.")
      console.error(error)
    } finally {
      setIsLoading(false)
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
          {isAdmin && activeSection === 'info' && (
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
                <Button 
                  variant={activeSection === 'info' ? "default" : "ghost"} 
                  className="w-full justify-start gap-2"
                  onClick={() => setActiveSection('info')}
                >
                  <Info size={18} />
                  Informações
                </Button>
                <Button 
                  variant={activeSection === 'applications' ? "default" : "ghost"} 
                  className="w-full justify-start gap-2"
                  onClick={() => setActiveSection('applications')}
                >
                  <Box size={18} />
                  Aplicações
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Conteúdo Principal Direita */}
        <div className="md:col-span-3">
          {activeSection === 'info' ? (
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
          ) : (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Aplicações</CardTitle>
                  <CardDescription>Lista de aplicações vinculadas à sigla {acronym.code}.</CardDescription>
                </div>
                {(isAdmin || isMember) && (
                  <Dialog open={isAppModalOpen} onOpenChange={setIsAppModalOpen}>
                    <DialogTrigger asChild>
                      <Button className="gap-2">
                        <Plus size={16} />
                        Adicionar Aplicação
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl lg:max-w-5xl xl:max-w-6xl w-[95vw] h-[90vh] flex flex-col p-0">
                      <DialogHeader className="px-6 py-4 border-b">
                        <DialogTitle>Nova Aplicação</DialogTitle>
                        <DialogDescription>
                          Cadastre uma nova aplicação para a sigla {acronym.code}. Preencha os detalhes técnicos e de governança.
                        </DialogDescription>
                      </DialogHeader>
                      <ScrollArea className="flex-1">
                        <div className="p-6">
                          <Tabs defaultValue="basico" className="w-full">
                            <TabsList className="w-full justify-start mb-6 h-auto p-1 bg-muted/50 overflow-x-auto flex-nowrap">
                              <TabsTrigger value="basico">1. Básico</TabsTrigger>
                              <TabsTrigger value="ownership">2. Ownership</TabsTrigger>
                              <TabsTrigger value="arquitetura">3. Arq/Tec</TabsTrigger>
                              <TabsTrigger value="infra">4. Infra</TabsTrigger>
                              <TabsTrigger value="seguranca">5. Seg/Comp</TabsTrigger>
                              <TabsTrigger value="integracao">6. APIs</TabsTrigger>
                              <TabsTrigger value="qualidade">7. CI/CD</TabsTrigger>
                              <TabsTrigger value="obs">8. Obs</TabsTrigger>
                              <TabsTrigger value="doc">9. Doc</TabsTrigger>
                              <TabsTrigger value="ciclo">10. Ciclo</TabsTrigger>
                            </TabsList>

                            <TabsContent value="basico" className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label htmlFor="app-name">Nome da Aplicação</Label>
                                  <Input id="app-name" value={newAppData.name} onChange={(e) => setNewAppData(prev => ({ ...prev, name: e.target.value }))} placeholder="Ex: Portal de Vendas" />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="app-type">Tipo</Label>
                                  <Select value={newAppData.type} onValueChange={(value) => setNewAppData(prev => ({ ...prev, type: value }))}>
                                    <SelectTrigger id="app-type"><SelectValue placeholder="Tipo" /></SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="Web">Web</SelectItem>
                                      <SelectItem value="API">API</SelectItem>
                                      <SelectItem value="Mobile">Mobile</SelectItem>
                                      <SelectItem value="Batch">Batch</SelectItem>
                                      <SelectItem value="Worker">Worker</SelectItem>
                                      <SelectItem value="Library">Library</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label htmlFor="app-tower">Torre Associada</Label>
                                  <Input id="app-tower" value={newAppData.tower || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, tower: e.target.value }))} placeholder="Ex: Canais Digitais" />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="app-domain">Domínio de Negócio</Label>
                                  <Input id="app-domain" value={newAppData.businessDomain || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, businessDomain: e.target.value }))} placeholder="Ex: Account Management" />
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label htmlFor="app-crit">Criticidade</Label>
                                  <Select value={newAppData.criticality || ""} onValueChange={(value) => setNewAppData(prev => ({ ...prev, criticality: value }))}>
                                    <SelectTrigger id="app-crit"><SelectValue placeholder="Criticidade" /></SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="Baixa">Baixa</SelectItem>
                                      <SelectItem value="Média">Média</SelectItem>
                                      <SelectItem value="Alta">Alta</SelectItem>
                                      <SelectItem value="Missão Crítica">Missão Crítica</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="app-status">Status</Label>
                                  <Select value={newAppData.status || "Ativo"} onValueChange={(value) => setNewAppData(prev => ({ ...prev, status: value }))}>
                                    <SelectTrigger id="app-status"><SelectValue placeholder="Status" /></SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="Em desenvolvimento">Em desenvolvimento</SelectItem>
                                      <SelectItem value="Produção">Produção</SelectItem>
                                      <SelectItem value="Descontinuada">Descontinuada</SelectItem>
                                      <SelectItem value="Ativo">Ativo</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="app-desc">Descrição Funcional</Label>
                                <Textarea id="app-desc" value={newAppData.description || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, description: e.target.value }))} placeholder="Breve descrição da aplicação" />
                              </div>
                            </TabsContent>

                            <TabsContent value="ownership" className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label>Time Responsável</Label>
                                  <Input value={newAppData.responsibleTeam || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, responsibleTeam: e.target.value }))} />
                                </div>
                                <div className="space-y-2">
                                  <Label>Tech Lead</Label>
                                  <Input value={newAppData.techLead || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, techLead: e.target.value }))} />
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label>Product Owner</Label>
                                  <Input value={newAppData.productOwner || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, productOwner: e.target.value }))} />
                                </div>
                                <div className="space-y-2">
                                  <Label>Contato do Time</Label>
                                  <Input value={newAppData.teamContact || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, teamContact: e.target.value }))} placeholder="Slack, Teams, e-mail" />
                                </div>
                              </div>
                              <div className="space-y-2">
                                <Label>SLA / SLO / SLI</Label>
                                <Input value={newAppData.slaInfo || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, slaInfo: e.target.value }))} />
                              </div>
                            </TabsContent>

                            <TabsContent value="arquitetura" className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label>Linguagem</Label>
                                  <Input value={newAppData.language || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, language: e.target.value }))} />
                                </div>
                                <div className="space-y-2">
                                  <Label>Framework</Label>
                                  <Input value={newAppData.framework || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, framework: e.target.value }))} />
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label>Arquitetura</Label>
                                  <Select value={newAppData.architecture || ""} onValueChange={(value) => setNewAppData(prev => ({ ...prev, architecture: value }))}>
                                    <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="Monólito">Monólito</SelectItem>
                                      <SelectItem value="Microserviço">Microserviço</SelectItem>
                                      <SelectItem value="Serverless">Serverless</SelectItem>
                                      <SelectItem value="Event-driven">Event-driven</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="space-y-2">
                                  <Label>Runtime</Label>
                                  <Input value={newAppData.runtime || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, runtime: e.target.value }))} />
                                </div>
                              </div>
                              <div className="space-y-2">
                                <Label>Stack Tecnológica (Geral)</Label>
                                <Input value={newAppData.techStack || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, techStack: e.target.value }))} />
                              </div>
                            </TabsContent>

                            <TabsContent value="infra" className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label>Plataforma</Label>
                                  <Input value={newAppData.platform || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, platform: e.target.value }))} placeholder="Kubernetes, VM, PaaS" />
                                </div>
                                <div className="space-y-2">
                                  <Label>Cloud Provider</Label>
                                  <Input value={newAppData.cloudProvider || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, cloudProvider: e.target.value }))} />
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label>Namespace</Label>
                                  <Input value={newAppData.namespace || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, namespace: e.target.value }))} />
                                </div>
                                <div className="space-y-2">
                                  <Label>Secrets Manager</Label>
                                  <Input value={newAppData.secretsManager || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, secretsManager: e.target.value }))} />
                                </div>
                              </div>
                            </TabsContent>

                            <TabsContent value="seguranca" className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label>Classificação de Dados</Label>
                                  <Select value={newAppData.dataClassification || ""} onValueChange={(value) => setNewAppData(prev => ({ ...prev, dataClassification: value }))}>
                                    <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="Público">Público</SelectItem>
                                      <SelectItem value="Interno">Interno</SelectItem>
                                      <SelectItem value="Sensível">Sensível</SelectItem>
                                      <SelectItem value="LGPD">LGPD</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="space-y-2">
                                  <Label>Identity Provider</Label>
                                  <Input value={newAppData.identityProvider || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, identityProvider: e.target.value }))} />
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label>Autenticação</Label>
                                  <Input value={newAppData.authentication || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, authentication: e.target.value }))} placeholder="OAuth2, SAML" />
                                </div>
                                <div className="space-y-2">
                                  <Label>Conformidade</Label>
                                  <Input value={newAppData.compliance || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, compliance: e.target.value }))} placeholder="LGPD, ISO, PCI" />
                                </div>
                              </div>
                            </TabsContent>

                            <TabsContent value="integracao" className="space-y-4">
                              <div className="space-y-2">
                                <Label>APIs Expostas (Swagger/OpenAPI Link)</Label>
                                <Input value={newAppData.apiExposed || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, apiExposed: e.target.value }))} />
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label>Eventos Publicados</Label>
                                  <Input value={newAppData.eventsPublished || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, eventsPublished: e.target.value }))} placeholder="Kafka, SNS" />
                                </div>
                                <div className="space-y-2">
                                  <Label>Eventos Consumidos</Label>
                                  <Input value={newAppData.eventsConsumed || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, eventsConsumed: e.target.value }))} />
                                </div>
                              </div>
                            </TabsContent>

                            <TabsContent value="qualidade" className="space-y-4">
                              <div className="space-y-2">
                                <Label>Repositório de Código</Label>
                                <Input value={newAppData.repository || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, repository: e.target.value }))} />
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label>Pipeline CI/CD</Label>
                                  <Input value={newAppData.pipeline || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, pipeline: e.target.value }))} />
                                </div>
                                <div className="space-y-2">
                                  <Label>Deploy Strategy</Label>
                                  <Input value={newAppData.deployStrategy || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, deployStrategy: e.target.value }))} placeholder="Blue/Green, Canary" />
                                </div>
                              </div>
                            </TabsContent>

                            <TabsContent value="obs" className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label>Logs (Kibana/Dynatrace)</Label>
                                  <Input value={newAppData.logsLink || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, logsLink: e.target.value }))} />
                                </div>
                                <div className="space-y-2">
                                  <Label>Métricas</Label>
                                  <Input value={newAppData.metricsLink || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, metricsLink: e.target.value }))} />
                                </div>
                              </div>
                              <div className="space-y-2">
                                <Label>Dashboards</Label>
                                <Input value={newAppData.dashboards || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, dashboards: e.target.value }))} />
                              </div>
                            </TabsContent>

                            <TabsContent value="doc" className="space-y-4">
                              <div className="space-y-2">
                                <Label>README / Wiki Link</Label>
                                <Input value={newAppData.readmeLink || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, readmeLink: e.target.value }))} />
                              </div>
                              <div className="space-y-2">
                                <Label>Guia de Onboarding</Label>
                                <Input value={newAppData.onboardingGuide || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, onboardingGuide: e.target.value }))} />
                              </div>
                            </TabsContent>

                            <TabsContent value="ciclo" className="space-y-4">
                              <div className="space-y-2">
                                <Label>Roadmap</Label>
                                <Input value={newAppData.roadmap || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, roadmap: e.target.value }))} />
                              </div>
                              <div className="space-y-2">
                                <Label>Riscos Conhecidos</Label>
                                <Textarea value={newAppData.knownRisks || ""} onChange={(e) => setNewAppData(prev => ({ ...prev, knownRisks: e.target.value }))} />
                              </div>
                            </TabsContent>
                          </Tabs>
                        </div>
                      </ScrollArea>
                      <DialogFooter className="p-6 border-t">
                        <Button variant="outline" onClick={() => setIsAppModalOpen(false)}>Cancelar</Button>
                        <Button onClick={handleCreateApp} disabled={isLoading}>
                          {isLoading ? <Loader2 size={16} className="animate-spin mr-2" /> : <Check size={16} className="mr-2" />}
                          Salvar Aplicação
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                )}
              </CardHeader>
              <CardContent>
                {acronym.applications && acronym.applications.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {acronym.applications.map((app) => (
                      <div key={app.id} className="p-4 border rounded-lg hover:bg-muted/30 transition-colors">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-bold text-primary">{app.name}</h4>
                          <Badge variant="outline">{app.type || "N/A"}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {app.description || "Nenhuma descrição fornecida."}
                        </p>
                        <div className="mt-4 flex flex-col gap-2">
                          <div className="flex items-center justify-between text-[10px] text-muted-foreground uppercase tracking-wider font-medium">
                            <span>Status: {app.status || "Ativo"}</span>
                            <span>Criado em: {new Date(app.createdAt).toLocaleDateString('pt-BR')}</span>
                          </div>
                          {app.ownership?.team && (
                            <div className="text-[10px] text-muted-foreground">
                              TEAM: <span className="font-bold text-foreground">{app.ownership.team.name}</span>
                            </div>
                          )}
                          {app.environments && app.environments.length > 0 && (
                            <div className="flex gap-1 flex-wrap">
                              {app.environments.map((ae: any) => (
                                <Badge key={ae.id} variant="secondary" className="text-[8px] h-4">
                                  {ae.environment.name}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed rounded-lg">
                    <Box size={48} className="text-muted-foreground mb-4 opacity-20" />
                    <h3 className="text-lg font-medium">Nenhuma aplicação encontrada</h3>
                    <p className="text-sm text-muted-foreground max-w-sm mt-1">
                      Não existem aplicações registradas para esta sigla no momento.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
