import { notFound } from "next/navigation"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { getAcronymByCode } from "../_actions/acronym-actions"
import { AcronymDetailView } from "./_components/acronym-detail-view"
import { prisma } from "@/lib/prisma"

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

  const isMemberByMembership = !!(session?.user?.id && (await prisma.acronymMembership.findUnique({
    where: {
      acronymId_userId: {
        acronymId: acronym.id,
        userId: session.user.id,
      },
    },
    select: { id: true },
  })))

  // Fallback de compatibilidade: enquanto existirem as equipes legadas sem vínculo ao `User`
  const isMemberLegacy =
    acronym.sustainabilityTeam.some(m => m.username === session?.user?.email || m.name === session?.user?.name) ||
    acronym.projectTeam.some(m => m.username === session?.user?.email || m.name === session?.user?.name)

  const isMember = isMemberByMembership || isMemberLegacy

  return <AcronymDetailView acronym={acronym as any} isAdmin={isAdmin} isMember={isMember} />
}
