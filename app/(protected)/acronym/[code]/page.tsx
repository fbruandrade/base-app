import { notFound } from "next/navigation"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { getAcronymByCode } from "../_actions/acronym-actions"
import { AcronymDetailView } from "./_components/acronym-detail-view"

export default async function AcronymPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params
  // Normalizar o código para evitar problemas de case e espaços
  const acronym = await getAcronymByCode(code.trim())

  if (!acronym) {
    notFound()
  }

  const session = await auth.api.getSession({
    headers: await headers(),
  })
  
  const isAdmin = (session?.user as any)?.role === "admin"
  
  const isMember = acronym.sustainabilityTeam.some(m => m.username === session?.user?.email || m.name === session?.user?.name) ||
                   acronym.projectTeam.some(m => m.username === session?.user?.email || m.name === session?.user?.name)

  return <AcronymDetailView acronym={acronym as any} isAdmin={isAdmin} isMember={isMember} />
}
