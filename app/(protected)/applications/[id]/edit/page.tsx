import { notFound } from "next/navigation"
import { getApplicationByKey } from "../../_actions/application-actions"
import { ApplicationForm } from "../../_components/application-form"

export default async function EditApplicationPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const application = await getApplicationByKey(id)

  if (!application) {
    notFound()
  }

  // Preparar dados para o formulário
  const initialData = {
    id: application.id,
    acronymId: application.acronymId || "",
    projectId: application.projects?.[0]?.id || "",
    name: application.name,
    slug: application.slug,
    description: application.description || "",
    visibility: application.visibility,
    environments: application.environments.map((env) => ({
      environment: env.environment,
      url: env.url || "",
      ingressClassName: env.ingressClassName || "",
      cpuRequest: env.cpuRequest || "",
      cpuLimit: env.cpuLimit || "",
      memoryRequest: env.memoryRequest || "",
      memoryLimit: env.memoryLimit || "",
    })),
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Editar Aplicação</h1>
        <p className="text-muted-foreground">
          Atualize os dados da aplicação <strong>{application.name}</strong>.
        </p>
      </div>
      <ApplicationForm initialData={initialData} isEditing />
    </div>
  )
}
