"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { getEffectivePermissionKeys } from "@/lib/authz"
import { revalidatePath } from "next/cache"
import { slugify } from "@/lib/slug"
import { EnvironmentType } from "@prisma/client"

type ApplicationFilters = {
  acronymId?: string | null
  projectId?: string | null
  search?: string | null
}

type ProjectFilters = {
  acronymId?: string | null
  search?: string | null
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

export async function listProjects(filters: ProjectFilters = {}) {
  const user = await getSessionUser()
  const isAdmin = (user as any)?.role === "admin"
  const membershipAcronymIds = isAdmin ? [] : await getMembershipAcronymIds(user.id)

  const where: any = {}
  if (!isAdmin) {
    const visibilityFilters: any[] = [{ visibility: "INTERNAL" }]
    if (membershipAcronymIds.length > 0) {
      visibilityFilters.push({
        visibility: "PRIVATE",
        acronymId: { in: membershipAcronymIds },
      })
    }
    where.OR = visibilityFilters
  }

  if (filters.acronymId) {
    where.acronymId = filters.acronymId
  }

  if (filters.search) {
    where.AND = [
      {
        OR: [
          { name: { contains: filters.search, mode: "insensitive" } },
          { slug: { contains: filters.search, mode: "insensitive" } },
        ],
      },
    ]
  }

  return prisma.project.findMany({
    where,
    orderBy: [{ acronym: { code: "asc" } }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      visibility: true,
      repoUrl: true,
      repoProvider: true,
      acronym: { select: { id: true, code: true, name: true } },
    },
  })
}

export async function listApplications(filters: ApplicationFilters = {}) {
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

  if (filters.projectId) {
    where.project = { ...(where.project ?? {}), id: filters.projectId }
  }

  if (filters.search) {
    where.AND = [
      {
        OR: [
          { name: { contains: filters.search, mode: "insensitive" } },
          { slug: { contains: filters.search, mode: "insensitive" } },
          { project: { name: { contains: filters.search, mode: "insensitive" } } },
        ],
      },
    ]
  }

  return prisma.application.findMany({
    where,
    orderBy: [{ project: { acronym: { code: "asc" } } }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      visibility: true,
      project: {
        select: {
          id: true,
          name: true,
          slug: true,
          acronym: { select: { id: true, code: true, name: true } },
        },
      },
      apis: {
        select: {
          id: true,
          name: true,
          slug: true,
          exposures: { select: { type: true } },
        },
      },
    },
  })
}

export async function createProject(input: {
  acronymId: string
  name: string
  slug?: string
  description?: string
  visibility?: string
  repoUrl?: string
  repoProvider?: string
}) {
  const user = await getSessionUser()
  const isAdmin = (user as any)?.role === "admin"

  if (!isAdmin) {
    await requireAcronymPermission({
      userId: user.id,
      acronymId: input.acronymId,
      anyOf: ["acronym.projects.create", "project.create"],
      actionLabel: "criar projetos",
    })
  }

  const slug = slugify(input.slug?.trim() || input.name)
  if (!slug) {
    throw new Error("Slug inválido para o projeto.")
  }

  const project = await prisma.project.create({
    data: {
      acronymId: input.acronymId,
      name: input.name.trim(),
      slug,
      description: input.description?.trim() || null,
      visibility: normalizeVisibility(input.visibility),
      repoUrl: input.repoUrl?.trim() || null,
      repoProvider: input.repoProvider?.trim() || null,
    },
  })

  revalidatePath("/applications")
  return project
}

export async function createApplication(input: {
  projectId: string
  name: string
  slug?: string
  description?: string
  visibility?: string
  environments?: {
    environment: EnvironmentType
    url?: string
    ingressClassName?: string
    cpuRequest?: string
    cpuLimit?: string
    memoryRequest?: string
    memoryLimit?: string
  }[]
}) {
  const user = await getSessionUser()
  const isAdmin = (user as any)?.role === "admin"

  const project = await prisma.project.findUnique({
    where: { id: input.projectId },
    select: { id: true, acronymId: true },
  })
  if (!project) {
    throw new Error("Projeto não encontrado.")
  }

  if (!isAdmin) {
    await requireAcronymPermission({
      userId: user.id,
      acronymId: project.acronymId,
      anyOf: ["application.create"],
      actionLabel: "criar aplicações",
    })
  }

  const slug = slugify(input.slug?.trim() || input.name)
  if (!slug) {
    throw new Error("Slug inválido para a aplicação.")
  }

  const application = await prisma.application.create({
    data: {
      projectId: project.id,
      name: input.name.trim(),
      slug,
      description: input.description?.trim() || null,
      visibility: normalizeVisibility(input.visibility),
      environments: input.environments ? {
        create: input.environments
      } : undefined
    },
  })

  revalidatePath("/applications")
  revalidatePath("/apis")
  return application
}

export async function getApplicationById(id: string) {
  const user = await getSessionUser()
  const isAdmin = (user as any)?.role === "admin"
  const membershipAcronymIds = isAdmin ? [] : await getMembershipAcronymIds(user.id)

  const application = await prisma.application.findUnique({
    where: { id },
    include: {
      project: {
        include: {
          acronym: true
        }
      },
      environments: true
    }
  })

  if (!application) return null

  if (!isAdmin && application.visibility === "PRIVATE") {
    if (!application.project?.acronymId || !membershipAcronymIds.includes(application.project.acronymId)) {
      throw new Error("Acesso negado")
    }
  }

  return application
}

export async function updateApplication(
  id: string,
  input: {
    projectId: string
    name: string
    slug?: string
    description?: string
    visibility?: string
    environments?: {
      environment: EnvironmentType
      url?: string
      ingressClassName?: string
      cpuRequest?: string
      cpuLimit?: string
      memoryRequest?: string
      memoryLimit?: string
    }[]
  }
) {
  const user = await getSessionUser()
  const isAdmin = (user as any)?.role === "admin"

  const application = await prisma.application.findUnique({
    where: { id },
    include: { project: true },
  })
  if (!application) {
    throw new Error("Aplicação não encontrada.")
  }

  if (!isAdmin) {
    await requireAcronymPermission({
      userId: user.id,
      acronymId: application.project?.acronymId || "",
      anyOf: ["application.edit"],
      actionLabel: "editar aplicações",
    })
  }

  const slug = slugify(input.slug?.trim() || input.name)
  if (!slug) {
    throw new Error("Slug inválido para a aplicação.")
  }

  const updated = await prisma.application.update({
    where: { id },
    data: {
      projectId: input.projectId,
      name: input.name.trim(),
      slug,
      description: input.description?.trim() || null,
      visibility: normalizeVisibility(input.visibility),
      environments: input.environments ? {
        deleteMany: {},
        create: input.environments
      } : undefined
    },
  })

  revalidatePath("/applications")
  return updated
}

export async function deleteApplication(id: string) {
  const user = await getSessionUser()
  const isAdmin = (user as any)?.role === "admin"

  const application = await prisma.application.findUnique({
    where: { id },
    include: { project: true },
  })
  if (!application) {
    throw new Error("Aplicação não encontrada.")
  }

  if (!isAdmin) {
    await requireAcronymPermission({
      userId: user.id,
      acronymId: application.project?.acronymId || "",
      anyOf: ["application.delete"],
      actionLabel: "excluir aplicações",
    })
  }

  await prisma.application.delete({
    where: { id },
  })

  revalidatePath("/applications")
}

export async function updateProject(
  id: string,
  input: {
    acronymId: string
    name: string
    slug?: string
    description?: string
    visibility?: string
    repoUrl?: string
    repoProvider?: string
  }
) {
  const user = await getSessionUser()
  const isAdmin = (user as any)?.role === "admin"

  const project = await prisma.project.findUnique({
    where: { id },
  })
  if (!project) {
    throw new Error("Projeto não encontrado.")
  }

  if (!isAdmin) {
    await requireAcronymPermission({
      userId: user.id,
      acronymId: project.acronymId,
      anyOf: ["acronym.projects.edit", "project.edit"],
      actionLabel: "editar projetos",
    })
  }

  const slug = slugify(input.slug?.trim() || input.name)
  if (!slug) {
    throw new Error("Slug inválido para o projeto.")
  }

  const updated = await prisma.project.update({
    where: { id },
    data: {
      acronymId: input.acronymId,
      name: input.name.trim(),
      slug,
      description: input.description?.trim() || null,
      visibility: normalizeVisibility(input.visibility),
      repoUrl: input.repoUrl?.trim() || null,
      repoProvider: input.repoProvider?.trim() || null,
    },
  })

  revalidatePath("/applications")
  return updated
}

export async function deleteProject(id: string) {
  const user = await getSessionUser()
  const isAdmin = (user as any)?.role === "admin"

  const project = await prisma.project.findUnique({
    where: { id },
  })
  if (!project) {
    throw new Error("Projeto não encontrado.")
  }

  if (!isAdmin) {
    await requireAcronymPermission({
      userId: user.id,
      acronymId: project.acronymId,
      anyOf: ["acronym.projects.delete", "project.delete"],
      actionLabel: "excluir projetos",
    })
  }

  await prisma.project.delete({
    where: { id },
  })

  revalidatePath("/applications")
}
