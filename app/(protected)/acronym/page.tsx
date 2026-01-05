import { getAcronyms } from "./_actions/acronym-actions"
import { AcronymManager } from "./_components/acronym-manager"
import { Toaster } from "@/components/ui/sonner"

export default async function AcronymsPage() {
  const acronyms = await getAcronyms()

  return (
    <>
      <AcronymManager initialAcronyms={acronyms} />
      <Toaster />
    </>
  )
}
