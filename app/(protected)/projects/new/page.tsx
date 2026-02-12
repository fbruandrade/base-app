import { getAcronyms } from "../../acronym/_actions/acronym-actions"
import { ProjectForm } from "../_components/project-form"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

export default async function NewProjectPage() {
  const acronyms = await getAcronyms()
  
  const formattedAcronyms = acronyms.map(a => ({
    id: a.id,
    code: a.code,
    name: a.name
  }))

  return (
    <div className="container mx-auto py-6">
      <Card>
        <CardHeader>
          <CardTitle>Novo Projeto</CardTitle>
          <CardDescription>
            Preencha as informações do projeto. Clique em salvar quando terminar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProjectForm acronyms={formattedAcronyms} />
        </CardContent>
      </Card>
    </div>
  )
}
