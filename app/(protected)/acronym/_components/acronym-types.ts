import { AcronymUpdateData } from "../_actions/acronym-actions"

export interface Acronym {
  id: string
  code: string
  name: string
  identifier: string | null
  description: string | null
  status: string | null
  impact: string | null
  categorization: string | null
  organization: string | null
  type: string | null
  origin: string | null
  implementationDate: Date | null
  company: string | null
  platform: string | null
  family: string | null
  functionalities: string | null
}

export type AcronymFormData = Partial<AcronymUpdateData>
