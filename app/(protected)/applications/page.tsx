import { getApplications } from "./_actions/application-actions"
import { ApplicationManager } from "./_components/application-manager"
import { Toaster } from "@/components/ui/sonner"

export default async function ApplicationsPage() {
  const applications = await getApplications()

  return (
    <div className="p-6">
      <ApplicationManager initialApplications={applications} />
      <Toaster />
    </div>
  )
}
