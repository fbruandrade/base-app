"use client"

import React from "react"
import { Pencil, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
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
import { Acronym, AcronymFormData } from "./acronym-types"

interface AcronymDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  editingAcronym: Acronym | null
  isReadOnly: boolean
  setIsReadOnly: (value: boolean) => void
  isAdmin: boolean
  isLoading: boolean
  formData: AcronymFormData
  setFormData: React.Dispatch<React.SetStateAction<AcronymFormData>>
  onSubmit: (e: React.FormEvent) => Promise<void>
}

export function AcronymDialog({
  isOpen,
  onOpenChange,
  editingAcronym,
  isReadOnly,
  setIsReadOnly,
  isAdmin,
  isLoading,
  formData,
  setFormData,
  onSubmit,
}: AcronymDialogProps) {
  
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-175 h-[80vh] flex flex-col p-0">
        <form onSubmit={onSubmit} className="flex flex-col h-full">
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
                            placeholder="Ex: J. Safra"
                            readOnly={isReadOnly}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4">
                        <div className="grid gap-2">
                          <Label htmlFor="platform">Plataforma</Label>
                          <Input
                            id="platform"
                            value={formData.platform}
                            onChange={(e) => setFormData(prev => ({ ...prev, platform: e.target.value }))}
                            placeholder="Ex: Windows, Linux..."
                            readOnly={isReadOnly}
                          />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="family">Família</Label>
                          <Input
                            id="family"
                            value={formData.family}
                            onChange={(e) => setFormData(prev => ({ ...prev, family: e.target.value }))}
                            placeholder="Ex: Java, .NET..."
                            readOnly={isReadOnly}
                          />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="identifier_attr">Identificador de Atributo</Label>
                          <Input
                            id="identifier_attr"
                            value={formData.identifier}
                            onChange={(e) => setFormData(prev => ({ ...prev, identifier: e.target.value }))}
                            placeholder="Ex: SIGLA-001"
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
                          placeholder="Liste as principais funcionalidades"
                          className="min-h-20"
                          readOnly={isReadOnly}
                        />
                      </div>
                    </TabsContent>

                  </div>
                </ScrollArea>
              </div>
            </Tabs>
          </div>

          <DialogFooter className="px-6 py-4 border-t shrink-0">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={isLoading}>
              {isReadOnly ? "Fechar" : "Cancelar"}
            </Button>
            {!isReadOnly && (
              <Button type="submit" disabled={isLoading} className="min-w-[120px]">
                {isLoading ? (
                  <>
                    <Loader2 size={16} className="mr-2 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  editingAcronym ? "Salvar Alterações" : "Criar Sigla"
                )}
              </Button>
            )}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
