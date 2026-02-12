import { ApplicationForm } from "../_components/application-form"

export default function NewApplicationPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Nova Aplicação</h1>
        <p className="text-muted-foreground">
          Cadastre uma nova aplicação no catálogo.
        </p>
      </div>
      <ApplicationForm />
    </div>
  )
}
