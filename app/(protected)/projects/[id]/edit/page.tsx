import { notFound } from "next/navigation"
import { getProjectById, getProjectBySlug } from "../../_actions/project-actions"
import { getAcronyms } from "../../../acronym/_actions/acronym-actions"
import { ProjectDetailView } from "../../_components/project-detail-view"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [maybeBySlug, maybeById, acronyms] = await Promise.all([
    getProjectBySlug(id),
    getProjectById(id),
    getAcronyms(),
  ])
  const project = maybeBySlug || maybeById

  if (!project) {
    notFound()
  }

  const session = await auth.api.getSession({
    headers: await headers(),
  })
  
  const isAdmin = (session?.user as any)?.role === "admin"

  return (
    <ProjectDetailView 
      project={project as any} 
      isAdmin={isAdmin} 
      acronyms={acronyms as any} 
      initialIsEditing={true} 
    />
  )
}
