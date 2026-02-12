"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { getEffectivePermissionKeys } from "@/lib/authz"
import { revalidatePath } from "next/cache"
import { slugify } from "@/lib/slug"
import { EnvironmentType } from "@prisma/client"

type ApiFilters = {
  acronymId?: string | null
  applicationId?: string | null
  search?: string | null
}

type ApplicationFilters = {
  acronymId?: string | null
}

function normalizeVisibility(input?: string | null) {
  return input === "PRIVATE" ? "PRIVATE" : "INTERNAL"
}

async function getSessionUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })
  if (!session?.user) {
    throw new Error("Não autorizado")
  }
  return session.user
}

async function getMembershipAcronymIds(userId: string) {
  const memberships = await prisma.acronymMembership.findMany({
    where: { userId },
    select: { acronymId: true },
  })
  return memberships.map((m) => m.acronymId)
}

async function requireAcronymPermission(input: {
  userId: string
  acronymId: string
  anyOf: string[]
  actionLabel: string
}) {
  const perms = await getEffectivePermissionKeys({
    userId: input.userId,
    acronymId: input.acronymId,
  })

  const allowed = input.anyOf.some((key) => perms.includes(key))
  if (!allowed) {
    throw new Error(`Acesso negado: você não tem permissão para ${input.actionLabel}.`)
  }
}

export async function listCatalogAcronyms() {
  const user = await getSessionUser()
  const isAdmin = (user as any)?.role === "admin"

  if (isAdmin) {
    return prisma.acronym.findMany({
      select: { id: true, code: true, name: true },
      orderBy: { code: "asc" },
    })
  }

  const memberships = await prisma.acronymMembership.findMany({
    where: { userId: user.id },
    select: {
      acronym: { select: { id: true, code: true, name: true } },
    },
    orderBy: { acronym: { code: "asc" } },
  })

  return memberships.map((m) => m.acronym)
}

export async function listApplicationsForApi(filters: ApplicationFilters = {}) {
  const user = await getSessionUser()
  const isAdmin = (user as any)?.role === "admin"
  const membershipAcronymIds = isAdmin ? [] : await getMembershipAcronymIds(user.id)

  const where: any = {}
  if (!isAdmin) {
    const visibilityFilters: any[] = [{ visibility: "INTERNAL" }]
    if (membershipAcronymIds.length > 0) {
      visibilityFilters.push({
        visibility: "PRIVATE",
        project: { acronymId: { in: membershipAcronymIds } },
      })
    }
    where.OR = visibilityFilters
  }

  if (filters.acronymId) {
    where.project = { acronymId: filters.acronymId }
  }

  return prisma.application.findMany({
    where,
    orderBy: [{ project: { acronym: { code: "asc" } } }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      project: {
        select: {
          id: true,
          acronym: { select: { id: true, code: true, name: true } },
        },
      },
    },
  })
}

export async function listApis(filters: ApiFilters = {}) {
  const user = await getSessionUser()
  const isAdmin = (user as any)?.role === "admin"
  const membershipAcronymIds = isAdmin ? [] : await getMembershipAcronymIds(user.id)

  const where: any = {}
  if (!isAdmin) {
    const visibilityFilters: any[] = [{ visibility: "INTERNAL" }]
    if (membershipAcronymIds.length > 0) {
      visibilityFilters.push({
        visibility: "PRIVATE",
        application: { project: { acronymId: { in: membershipAcronymIds } } },
      })
    }
    where.OR = visibilityFilters
  }

  if (filters.acronymId) {
    where.application = { project: { acronymId: filters.acronymId } }
  }

  if (filters.applicationId) {
    where.application = { ...(where.application ?? {}), id: filters.applicationId }
  }

  if (filters.search) {
    where.AND = [
      {
        OR: [
          { name: { contains: filters.search, mode: "insensitive" } },
          { slug: { contains: filters.search, mode: "insensitive" } },
          { application: { name: { contains: filters.search, mode: "insensitive" } } },
        ],
      },
    ]
  }

  return prisma.api.findMany({
    where,
    orderBy: [{ application: { project: { acronym: { code: "asc" } } } }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      visibility: true,
      protocol: true,
      version: true,
      specUrl: true,
      application: {
        select: {
          id: true,
          name: true,
          project: {
            select: {
              acronym: { select: { id: true, code: true, name: true } },
            },
          },
        },
      },
      exposures: {
        select: {
          id: true,
          type: true,
          url: true,
          environment: true,
          gatewayName: true,
        },
      },
    },
  })
}

export async function createApi(input: {
  applicationId: string
  name: string
  slug?: string
  description?: string
  visibility?: string
  protocol?: string
  version?: string
  specUrl?: string
  exposures?: Array<{
    type: "DIRECT" | "GATEWAY"
    url: string
    environment?: string
    gatewayName?: string
  }>
}) {
  const user = await getSessionUser()
  const isAdmin = (user as any)?.role === "admin"

  const application = await prisma.application.findUnique({
    where: { id: input.applicationId },
    select: {
      id: true,
      project: { select: { acronymId: true } },
    },
  })
  if (!application) {
    throw new Error("Aplicação não encontrada.")
  }

  if (!isAdmin) {
    if (!application.project) {
       throw new Error("Aplicação não está vinculada a um projeto/sigla.")
    }
    await requireAcronymPermission({
      userId: user.id,
      acronymId: application.project.acronymId,
      anyOf: ["api.create"],
      actionLabel: "criar APIs",
    })
  }

  const slug = slugify(input.slug?.trim() || input.name)
  if (!slug) {
    throw new Error("Slug inválido para a API.")
  }

  const exposures = (input.exposures || [])
    .map((exposure) => ({
      type: exposure.type,
      url: exposure.url.trim(),
      environment: (exposure.environment?.trim() as EnvironmentType) || null,
      gatewayName: exposure.gatewayName?.trim() || null,
    }))
    .filter((exposure) => exposure.url.length > 0)

  const api = await prisma.api.create({
    data: {
      applicationId: application.id,
      name: input.name.trim(),
      slug,
      description: input.description?.trim() || null,
      visibility: normalizeVisibility(input.visibility),
      protocol: input.protocol?.trim() || null,
      version: input.version?.trim() || null,
      specUrl: input.specUrl?.trim() || null,
      exposures: exposures.length > 0 ? { create: exposures } : undefined,
    },
  })

  revalidatePath("/apis")
  revalidatePath("/applications")
  return api
}
