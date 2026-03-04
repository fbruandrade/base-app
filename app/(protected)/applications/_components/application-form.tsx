"use client"

import React, { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useFieldArray } from "react-hook-form"
import * as z from "zod"
import { Loader2, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { EnvironmentType } from "@prisma/client"

import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

import {
  createApplication,
  updateApplication,
  listCatalogAcronyms,
  listProjects,
} from "../_actions/application-actions"
import { getInfraTargetsForSelect } from "../../admin/infra/_actions/infra-target-actions"

const environmentSchema = z.object({
  environment: z.nativeEnum(EnvironmentType),
  url: z.string().url().optional().or(z.literal("")),
  ingressClassName: z.string().optional(),
  cpuRequest: z.string().optional(),
  cpuLimit: z.string().optional(),
  memoryRequest: z.string().optional(),
  memoryLimit: z.string().optional(),
  infraTargetId: z.string().optional(),
})

const applicationSchema = z.object({
  acronymId: z.string().min(1, "Selecione uma sigla"),
  projectId: z.string().min(1, "Selecione um projeto"),
  name: z.string().min(2, "O nome deve ter pelo menos 2 caracteres"),
  slug: z.string().optional(),
  description: z.string().optional(),
  visibility: z.enum(["INTERNAL", "PRIVATE"]),
  environments: z.array(environmentSchema).optional(),
})

type ApplicationFormValues = z.infer<typeof applicationSchema>

interface ApplicationFormProps {
  initialData?: any
  isEditing?: boolean
  fixedProjectId?: string
  fixedAcronyms?: { id: string; code: string; name: string }[]
  onSuccess?: () => void
  onCancel?: () => void
}

export function ApplicationForm({ 
  initialData, 
  isEditing = false, 
  fixedProjectId, 
  fixedAcronyms,
  onSuccess,
  onCancel
}: ApplicationFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [acronyms, setAcronyms] = useState<{ id: string; code: string; name: string }[]>([])
  const [projects, setProjects] = useState<{ id: string; name: string }[]>([])
  const [infraTargets, setInfraTargets] = useState<Awaited<ReturnType<typeof getInfraTargetsForSelect>>>([])

  const form = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: initialData || {
      acronymId: fixedAcronyms && fixedAcronyms.length === 1 ? fixedAcronyms[0].id : "",
      projectId: fixedProjectId || "",
      name: "",
      slug: "",
      description: "",
      visibility: "INTERNAL",
      environments: [],
    },
  })

  const { fields, append, remove } = useFieldArray({
    name: "environments",
    control: form.control,
  })

  const selectedAcronymId = form.watch("acronymId")

  useEffect(() => {
    async function loadAcronyms() {
      if (fixedAcronyms) {
        setAcronyms(fixedAcronyms)
        return
      }
      try {
        const data = await listCatalogAcronyms()
        setAcronyms(data)
      } catch (error) {
        toast.error("Erro ao carregar siglas")
      }
    }
    loadAcronyms()
  }, [fixedAcronyms])

  useEffect(() => {
    async function loadProjects() {
      if (fixedProjectId) {
        // Se o projeto é fixo, não precisamos carregar a lista de projetos do acrônimo
        return
      }
      if (!selectedAcronymId) {
        setProjects([])
        return
      }
      try {
        const data = await listProjects({ acronymId: selectedAcronymId })
        setProjects(data)
        
        // Se estamos editando e o projectId atual não está na lista (raro, mas possível),
        // ou se o formulário acabou de ser resetado/carregado, garantimos que o valor do form
        // seja mantido se for válido. O Radix/Shadcn Select às vezes precisa que a lista
        // esteja disponível para mostrar o label correto.
        const currentProjectId = form.getValues("projectId")
        if (currentProjectId && !data.find(p => p.id === currentProjectId)) {
           // Opcional: buscar o projeto individualmente se necessário
        }
      } catch (error) {
        toast.error("Erro ao carregar projetos")
      }
    }
    loadProjects()
  }, [selectedAcronymId, fixedProjectId, form])

  useEffect(() => {
    async function loadInfraTargets() {
      try {
        const data = await getInfraTargetsForSelect()
        setInfraTargets(data)
      } catch {
        // silently ignore — infra targets are optional
      }
    }
    loadInfraTargets()
  }, [])

  async function onSubmit(data: ApplicationFormValues) {
    setLoading(true)
    try {
      if (isEditing && initialData?.id) {
        await updateApplication(initialData.id, data as any)
        toast.success("Aplicação atualizada com sucesso")
      } else {
        await createApplication(data as any)
        toast.success("Aplicação criada com sucesso")
      }
      
      if (onSuccess) {
        onSuccess()
      } else {
        router.push("/applications")
        router.refresh()
      }
    } catch (error: any) {
      toast.error(error.message || "Erro ao salvar aplicação")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Informações Básicas</CardTitle>
              <CardDescription>Defina a hierarquia e identificação da aplicação.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {!fixedAcronyms && (
                <FormField
                  control={form.control}
                  name="acronymId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sigla</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione a sigla" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {acronyms.map((acronym) => (
                            <SelectItem key={acronym.id} value={acronym.id}>
                              {acronym.code} - {acronym.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {fixedAcronyms && fixedAcronyms.length > 1 && (
                <FormField
                  control={form.control}
                  name="acronymId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sigla</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione a sigla" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {fixedAcronyms.map((acronym) => (
                            <SelectItem key={acronym.id} value={acronym.id}>
                              {acronym.code} - {acronym.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {!fixedProjectId && (
                <FormField
                  control={form.control}
                  name="projectId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Projeto</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={!selectedAcronymId}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione o projeto" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {projects.map((project) => (
                            <SelectItem key={project.id} value={project.id}>
                              {project.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome da Aplicação</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: Portal de Vendas" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="slug"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Slug (opcional)</FormLabel>
                    <FormControl>
                      <Input placeholder="portal-vendas" {...field} />
                    </FormControl>
                    <FormDescription>Deixe em branco para gerar automaticamente.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="visibility"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Visibilidade</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione a visibilidade" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="INTERNAL">Interno</SelectItem>
                        <SelectItem value="PRIVATE">Privado</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Detalhes</CardTitle>
              <CardDescription>Informações adicionais sobre a aplicação.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descrição</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Descreva o propósito desta aplicação..."
                        className="min-h-[150px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Ambientes</CardTitle>
              <CardDescription>Configure os ambientes onde a aplicação está implantada.</CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append({ environment: EnvironmentType.TI, url: "" })}
            >
              <Plus className="mr-2 h-4 w-4" />
              Adicionar Ambiente
            </Button>
          </CardHeader>
          <CardContent className="space-y-6">
            {fields.map((field, index) => (
              <div key={field.id} className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium">Ambiente #{index + 1}</h4>
                  <Button type="button" variant="ghost" size="sm" onClick={() => remove(index)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name={`environments.${index}.environment`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tipo</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione o ambiente" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {Object.values(EnvironmentType).map((type) => (
                              <SelectItem key={type} value={type}>
                                {type}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`environments.${index}.url`}
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel>URL</FormLabel>
                        <FormControl>
                          <Input placeholder="https://app.exemplo.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name={`environments.${index}.infraTargetId`}
                    render={({ field }) => (
                      <FormItem className="md:col-span-3">
                        <FormLabel>Infraestrutura</FormLabel>
                        <Select
                          onValueChange={(v) => field.onChange(v === "__none__" ? "" : v)}
                          value={field.value || "__none__"}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione o target (opcional)" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="__none__">Nenhum</SelectItem>
                            {infraTargets.map((t) => (
                              <SelectItem key={t.id} value={t.id}>
                                {t.provider.name} — {t.name}{t.region ? ` (${t.region})` : ""}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <FormField
                    control={form.control}
                    name={`environments.${index}.cpuRequest`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>CPU Request</FormLabel>
                        <FormControl>
                          <Input placeholder="100m" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`environments.${index}.cpuLimit`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>CPU Limit</FormLabel>
                        <FormControl>
                          <Input placeholder="200m" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`environments.${index}.memoryRequest`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Memória Request</FormLabel>
                        <FormControl>
                          <Input placeholder="256Mi" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`environments.${index}.memoryLimit`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Memória Limit</FormLabel>
                        <FormControl>
                          <Input placeholder="512Mi" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                {index < fields.length - 1 && <Separator className="mt-4" />}
              </div>
            ))}
            {fields.length === 0 && (
              <div className="text-center py-6 text-muted-foreground border-2 border-dashed rounded-lg">
                Nenhum ambiente configurado.
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Button 
            type="button" 
            variant="outline" 
            onClick={onCancel ? onCancel : () => router.back()}
            disabled={loading}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isEditing ? "Salvar Alterações" : "Criar Aplicação"}
          </Button>
        </div>
      </form>
    </Form>
  )
}
