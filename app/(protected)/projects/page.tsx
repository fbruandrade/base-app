import { getProjects } from "./_actions/project-actions"
import { ProjectManager } from "./_components/project-manager"
import { Toaster } from "@/components/ui/sonner"

export default async function ProjectsPage() {
  const projects = await getProjects()

  return (
    <>
      <ProjectManager initialProjects={projects as any} />
      <Toaster />
    </>
  )
}
