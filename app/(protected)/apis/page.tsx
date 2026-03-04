import { ApiCatalog } from "./_components/api-catalog"
import { Toaster } from "@/components/ui/sonner"
import { listCatalogAcronyms, listApis } from "./_actions/api-actions"

export default async function ApisPage() {
  const acronyms = await listCatalogAcronyms()
  const initialApis = await listApis({ acronymId: null, applicationId: null, search: null })

  return (
    <>
      <ApiCatalog initialAcronyms={acronyms} initialApis={initialApis} />
      <Toaster />
    </>
  )
}
