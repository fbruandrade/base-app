import { getAcronyms } from "./_actions/acronym-actions"
import { AcronymManager } from "./_components/acronym-manager"
import { Toaster } from "@/components/ui/sonner"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"

export default async function AcronymsPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })
  const acronyms = await getAcronyms()

  return (
    <>
      <AcronymManager initialAcronyms={acronyms} initialSession={session} />
      <Toaster />
    </>
  )
}
