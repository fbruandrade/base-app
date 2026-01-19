"use client"

import React, { useState, useEffect } from "react"
import { 
  Plus, 
  ChevronRight, 
  ChevronLeft, 
  Check, 
  Laptop, 
  Library, 
  Code2, 
  Rocket, 
  Building2, 
  Tag, 
  Box,
  Layout,
  Globe,
  Database,
  Cloud,
  Server
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { getAcronyms } from "@/app/(protected)/acronym/_actions/acronym-actions"

type ResourceType = "app" | "lib"

interface FormData {
  type: ResourceType
  acronymId: string
  tower: string
  stack: string
  framework: string
  name: string
  delivery: string[]
}

const STEPS = [
  { id: 1, title: "Tipo", description: "O que você deseja criar?" },
  { id: 2, title: "Organização", description: "Vincular a uma sigla e torre" },
  { id: 3, title: "Stack", description: "Escolher as tecnologias" },
  { id: 4, title: "Identificação", description: "Dar um nome ao recurso" },
  { id: 5, title: "Entrega", description: "Onde será entregue?" },
]

const STACKS = [
  { id: "node", name: "Node.js", frameworks: ["Express", "NestJS", "Next.js"] },
  { id: "java", name: "Java", frameworks: ["Spring Boot", "Quarkus"] },
  { id: "python", name: "Python", frameworks: ["FastAPI", "Django", "Flask"] },
  { id: "go", name: "Go", frameworks: ["Gin", "Echo"] },
  { id: "csharp", name: "C# / .NET", frameworks: ["ASP.NET Core"] },
]

const DELIVERY_OPTIONS = [
  { id: "on-premise", name: "On-Premise", icon: Server },
  { id: "aws", name: "AWS (Cloud)", icon: Cloud },
  { id: "azure", name: "Azure (Cloud)", icon: Cloud },
  { id: "kubernetes", name: "Kubernetes Cluster", icon: Box },
]

const TOWERS = [
  "Canais Digitais",
  "Crédito",
  "Investimentos",
  "Core Banking",
  "Seguros",
  "Dados & IA",
]

export function ResourceWizard({
  initialOpen = false,
}: {
  initialOpen?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [hasAutoOpened, setHasAutoOpened] = useState(false)
  const [step, setStep] = useState(1)
  const [acronyms, setAcronyms] = useState<any[]>([])
  const [loadingAcronyms, setLoadingAcronyms] = useState(false)
  
  const [formData, setFormData] = useState<FormData>({
    type: "app",
    acronymId: "",
    tower: "",
    stack: "",
    framework: "",
    name: "",
    delivery: [],
  })

  useEffect(() => {
    if (open) {
      loadAcronyms()
    }
  }, [open])

  useEffect(() => {
    if (initialOpen && !hasAutoOpened) {
      setOpen(true)
      setHasAutoOpened(true)
    }
  }, [initialOpen, hasAutoOpened])

  async function loadAcronyms() {
    setLoadingAcronyms(true)
    try {
      const data = await getAcronyms()
      setAcronyms(data)
    } catch (error) {
      console.error("Failed to load acronyms", error)
    } finally {
      setLoadingAcronyms(false)
    }
  }

  const handleNext = () => {
    if (step < STEPS.length) {
      setStep(step + 1)
    }
  }

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1)
    }
  }

  const handleFinish = async () => {
    // Aqui seria a chamada para a action de criação
    toast.success(`${formData.type === 'app' ? 'Aplicativo' : 'Biblioteca'} criado com sucesso!`)
    setOpen(false)
    resetForm()
  }

  const resetForm = () => {
    setStep(1)
    setFormData({
      type: "app",
      acronymId: "",
      tower: "",
      stack: "",
      framework: "",
      name: "",
      delivery: [],
    })
  }

  const selectedAcronym = acronyms.find(a => a.id === formData.acronymId)
  
  const getExpectedNamePattern = () => {
    const prefix = formData.type === "app" ? "apl" : "lib"
    const acronymCode = selectedAcronym?.code?.toLowerCase() || "sigla"
    return `${prefix}-xxx-${acronymCode}`
  }

  const validateStep = () => {
    switch (step) {
      case 1: return !!formData.type
      case 2: return !!formData.acronymId && !!formData.tower
      case 3: return !!formData.stack && !!formData.framework
      case 4: {
        const pattern = formData.type === "app" ? /^apl-[\w-]+-\w+$/ : /^lib-[\w-]+-\w+$/
        return pattern.test(formData.name)
      }
      case 5: return formData.delivery.length > 0
      default: return false
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => {
      setOpen(v)
      if (!v) resetForm()
    }}>
      <DialogTrigger asChild>
        <Button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-sm font-medium hover:bg-primary/90 transition-colors text-primary-foreground shadow-sm">
          <Plus size={18} />
          <span>Novo Recurso</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] h-[650px] flex flex-col p-0 overflow-hidden">
        <DialogHeader className="p-6 border-b">
          <div className="flex items-center gap-2 text-xs font-semibold text-primary uppercase tracking-wider mb-1">
            <span>Passo {step} de {STEPS.length}</span>
            <ChevronRight size={12} />
            <span>{STEPS[step - 1].title}</span>
          </div>
          <DialogTitle className="text-2xl">{STEPS[step - 1].title}</DialogTitle>
          <DialogDescription>
            {STEPS[step - 1].description}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6">
          {step === 1 && (
            <div className="grid grid-cols-2 gap-4">
              <Card 
                className={cn(
                  "cursor-pointer hover:border-primary transition-all border-2",
                  formData.type === "app" ? "border-primary bg-primary/5" : "border-transparent"
                )}
                onClick={() => setFormData({ ...formData, type: "app" })}
              >
                <CardContent className="flex flex-col items-center justify-center p-6 text-center">
                  <div className={cn(
                    "w-12 h-12 rounded-full flex items-center justify-center mb-4",
                    formData.type === "app" ? "bg-primary text-white" : "bg-muted"
                  )}>
                    <Laptop size={24} />
                  </div>
                  <h3 className="font-bold text-lg mb-1">Aplicativo</h3>
                  <p className="text-xs text-muted-foreground">Sistema completo com interface ou backend para usuários finais.</p>
                </CardContent>
              </Card>

              <Card 
                className={cn(
                  "cursor-pointer hover:border-primary transition-all border-2",
                  formData.type === "lib" ? "border-primary bg-primary/5" : "border-transparent"
                )}
                onClick={() => setFormData({ ...formData, type: "lib" })}
              >
                <CardContent className="flex flex-col items-center justify-center p-6 text-center">
                  <div className={cn(
                    "w-12 h-12 rounded-full flex items-center justify-center mb-4",
                    formData.type === "lib" ? "bg-primary text-white" : "bg-muted"
                  )}>
                    <Library size={24} />
                  </div>
                  <h3 className="font-bold text-lg mb-1">Biblioteca</h3>
                  <p className="text-xs text-muted-foreground">Pacote de código reutilizável para outros aplicativos ou serviços.</p>
                </CardContent>
              </Card>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label>Sigla Vinculada</Label>
                <Select 
                  onValueChange={(v) => setFormData({ ...formData, acronymId: v })}
                  value={formData.acronymId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={loadingAcronyms ? "Carregando siglas..." : "Selecione uma sigla"} />
                  </SelectTrigger>
                  <SelectContent>
                    {acronyms.map((acronym) => (
                      <SelectItem key={acronym.id} value={acronym.id}>
                        {acronym.code} - {acronym.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-[11px] text-muted-foreground">Sua aplicação deve estar associada a uma sigla de negócio válida.</p>
              </div>

              <div className="space-y-2">
                <Label>Torre (LOB)</Label>
                <Select 
                  onValueChange={(v) => setFormData({ ...formData, tower: v })}
                  value={formData.tower}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a torre" />
                  </SelectTrigger>
                  <SelectContent>
                    {TOWERS.map((tower) => (
                      <SelectItem key={tower} value={tower}>
                        {tower}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label>Linguagem / Runtime</Label>
                <div className="grid grid-cols-2 gap-3">
                  {STACKS.map((stack) => (
                    <button
                      key={stack.id}
                      onClick={() => setFormData({ ...formData, stack: stack.id, framework: "" })}
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-lg border text-left transition-all",
                        formData.stack === stack.id 
                          ? "border-primary bg-primary/5 ring-1 ring-primary" 
                          : "hover:bg-muted"
                      )}
                    >
                      <div className={cn(
                        "p-2 rounded bg-muted",
                        formData.stack === stack.id && "bg-primary/20 text-primary"
                      )}>
                        <Code2 size={16} />
                      </div>
                      <span className="text-sm font-medium">{stack.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {formData.stack && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
                  <Label>Framework / Template</Label>
                  <Select 
                    onValueChange={(v) => setFormData({ ...formData, framework: v })}
                    value={formData.framework}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o framework" />
                    </SelectTrigger>
                    <SelectContent>
                      {STACKS.find(s => s.id === formData.stack)?.frameworks.map((fw) => (
                        <SelectItem key={fw} value={fw}>{fw}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label>Nome do Recurso</Label>
                <Input 
                  placeholder={getExpectedNamePattern()}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value.toLowerCase() })}
                />
                <div className="p-3 bg-muted/50 rounded-lg border border-dashed flex items-start gap-3">
                  <div className="mt-0.5 text-primary">
                    <Check size={14} />
                  </div>
                  <div className="text-[11px] leading-relaxed">
                    <p className="font-semibold mb-1 uppercase tracking-wider">Padrão de nomenclatura:</p>
                    <p>Para {formData.type === "app" ? "aplicativos" : "bibliotecas"}, use: <code className="bg-primary/10 text-primary px-1 rounded">{getExpectedNamePattern()}</code></p>
                    <p className="mt-1 text-muted-foreground italic">* Onde <code className="bg-primary/10 text-primary px-1 rounded">xxx</code> é o identificador único da sua aplicação.</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase text-muted-foreground">Sigla</Label>
                  <div className="flex items-center gap-2 p-2 bg-muted rounded-md text-sm font-medium">
                    <Tag size={14} className="text-primary" />
                    {selectedAcronym?.code || "---"}
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase text-muted-foreground">Prefixo</Label>
                  <div className="flex items-center gap-2 p-2 bg-muted rounded-md text-sm font-medium">
                    <Layout size={14} className="text-primary" />
                    {formData.type === "app" ? "apl-" : "lib-"}
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <Label>Selecione os ambientes de entrega</Label>
              <div className="grid grid-cols-1 gap-2">
                {DELIVERY_OPTIONS.map((option) => (
                  <label
                    key={option.id}
                    className={cn(
                      "flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all",
                      formData.delivery.includes(option.id)
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-muted-foreground/30"
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "w-10 h-10 rounded-lg flex items-center justify-center",
                        formData.delivery.includes(option.id) ? "bg-primary text-white" : "bg-muted"
                      )}>
                        <option.icon size={20} />
                      </div>
                      <div>
                        <p className="font-bold text-sm">{option.name}</p>
                        <p className="text-xs text-muted-foreground">Infraestrutura gerenciada pelo IDP</p>
                      </div>
                    </div>
                    <div className={cn(
                      "w-6 h-6 rounded-full border-2 flex items-center justify-center",
                      formData.delivery.includes(option.id) ? "border-primary bg-primary" : "border-muted"
                    )}>
                      {formData.delivery.includes(option.id) && <Check size={14} className="text-white" />}
                    </div>
                    <input
                      type="checkbox"
                      className="hidden"
                      checked={formData.delivery.includes(option.id)}
                      onChange={(e) => {
                        const next = e.target.checked
                          ? [...formData.delivery, option.id]
                          : formData.delivery.filter(id => id !== option.id)
                        setFormData({ ...formData, delivery: next })
                      }}
                    />
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="p-6 border-t bg-muted/20">
          <div className="flex justify-between w-full">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={step === 1}
              className="gap-2"
            >
              <ChevronLeft size={16} />
              Voltar
            </Button>

            {step < STEPS.length ? (
              <Button
                onClick={handleNext}
                disabled={!validateStep()}
                className="gap-2"
              >
                Próximo
                <ChevronRight size={16} />
              </Button>
            ) : (
              <Button
                onClick={handleFinish}
                disabled={!validateStep()}
                className="gap-2 bg-green-600 hover:bg-green-700"
              >
                <Rocket size={16} />
                Criar Recurso
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
