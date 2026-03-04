import { notFound } from "next/navigation"
import Link from "next/link"
import { getApplicationByKey } from "../_actions/application-actions"
import { ApplicationProjectSwitcher } from "../_components/application-project-switcher"
import { Badge } from "@/components/ui/badge"

export default async function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const application = await getApplicationByKey(id)
  if (!application) return notFound()

  const projects = application.projects || []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{application.name}</h1>
        <p className="text-muted-foreground">
          Slug: <Badge variant="secondary">{application.slug}</Badge>
          {application.acronym && (
            <> · Sigla: <Badge variant="outline">{application.acronym.code}</Badge></>
          )}
        </p>
      </div>

      <div className="text-sm">
        <div className="text-muted-foreground">Projetos</div>
        {projects.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            {projects.map((project: any) => (
              <Link key={project.id} href={`/projects/${project.slug}`} className="font-medium underline underline-offset-4">
                {project.name}
              </Link>
            ))}
          </div>
        ) : (
          <span className="italic text-muted-foreground">Sem projeto associado</span>
        )}
      </div>

      <ApplicationProjectSwitcher
        applicationId={application.id}
        currentProjects={projects.map((p: any) => ({ id: p.id, name: p.name, slug: p.slug, acronyms: p.acronyms }))}
      />
    </div>
  )
}
