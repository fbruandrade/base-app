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
    orderBy: { acronym: { code: "asc" } } as any,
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
        acronyms: { some: { id: { in: membershipAcronymIds } } },
      })
    }
    where.OR = visibilityFilters
  }

  if (filters.acronymId) {
    where.acronyms = { some: { id: filters.acronymId } }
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
    orderBy: [{ name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      visibility: true,
      repoUrl: true,
      repoProvider: true,
      acronyms: { select: { id: true, code: true, name: true } },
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
        acronym: { id: { in: membershipAcronymIds } },
      })
    }
    where.OR = visibilityFilters
  }

  if (filters.acronymId) {
    where.acronym = { id: filters.acronymId }
  }

  if (filters.projectId) {
    const key = filters.projectId
    where.projects = {
      some: {
        OR: [
          { id: key },
          { slug: key },
        ],
      },
    }
  }

  if (filters.search) {
    where.AND = [
      {
        OR: [
          { name: { contains: filters.search, mode: "insensitive" } },
          { slug: { contains: filters.search, mode: "insensitive" } },
          { projects: { some: { name: { contains: filters.search, mode: "insensitive" } } } },
        ],
      },
    ]
  }

  return prisma.application.findMany({
    where,
    orderBy: [{ name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      visibility: true,
      acronym: {
        select: { id: true, code: true, name: true },
      },
      projects: {
        select: {
          id: true,
          name: true,
          slug: true,
          acronyms: { select: { id: true, code: true, name: true } },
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
      name: input.name.trim(),
      slug,
      description: input.description?.trim() || null,
      visibility: normalizeVisibility(input.visibility),
      repoUrl: input.repoUrl?.trim() || null,
      repoProvider: input.repoProvider?.trim() || null,
      acronyms: {
        connect: { id: input.acronymId }
      }
    },
  })

  revalidatePath("/applications")
  return project
}

export async function createApplication(input: {
  acronymId: string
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
    infraTargetId?: string
  }[]
}) {
  const user = await getSessionUser()
  const isAdmin = (user as any)?.role === "admin"

  if (!isAdmin && input.acronymId) {
    await requireAcronymPermission({
      userId: user.id,
      acronymId: input.acronymId,
      anyOf: ["application.create"],
      actionLabel: "criar aplicações",
    })
  }

  const slug = slugify(input.slug?.trim() || input.name)
  if (!slug) {
    throw new Error("Slug inválido para a aplicação.")
  }

  if (!input.acronymId) {
    throw new Error("Selecione uma sigla válida para a aplicação.")
  }

  const application = await prisma.application.create({
    data: {
      acronymId: input.acronymId,
      name: input.name.trim(),
      slug,
      description: input.description?.trim() || null,
      visibility: normalizeVisibility(input.visibility),
      projects: input.projectId ? {
        connect: { id: input.projectId }
      } : undefined,
      environments: input.environments ? {
        create: input.environments.map(({ infraTargetId, ...rest }) => ({
          ...rest,
          infraTargetId: infraTargetId || null,
        }))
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
      acronym: true,
      projects: {
        include: {
          acronyms: true
        }
      },
      members: {
        include: { user: true }
      },
      environments: {
        include: { infraTarget: { include: { provider: true } } }
      }
    }
  })

  if (!application) return null

  if (!isAdmin && application.visibility === "PRIVATE") {
    if (!application.acronymId || !membershipAcronymIds.includes(application.acronymId)) {
      throw new Error("Acesso negado")
    }
  }

  return application
}

export async function getApplicationByKey(key: string) {
  // Tenta primeiro por slug (preferencial), cai para ID se não encontrar
  const bySlug = await prisma.application.findFirst({
    where: { slug: key },
    include: {
      acronym: true,
      projects: { include: { acronyms: true } },
      members: { include: { user: true } },
      environments: {
        include: { infraTarget: { include: { provider: true } } }
      },
    },
  })
  if (bySlug) {
    const user = await getSessionUser()
    const isAdmin = (user as any)?.role === "admin"
    if (!isAdmin && bySlug.visibility === "PRIVATE") {
      if (!bySlug.acronymId) {
        throw new Error("Acesso negado: aplicação sem sigla.")
      }
      const membershipAcronymIds = await getMembershipAcronymIds(user.id)
      if (!membershipAcronymIds.includes(bySlug.acronymId)) {
        throw new Error("Acesso negado")
      }
    }
    return bySlug
  }

  return getApplicationById(key)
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
      infraTargetId?: string
    }[]
  }
) {
  const user = await getSessionUser()
  const isAdmin = (user as any)?.role === "admin"

  const application = await prisma.application.findUnique({
    where: { id },
    include: { acronym: true },
  })
  if (!application) {
    throw new Error("Aplicação não encontrada.")
  }

  if (!isAdmin && application.acronymId) {
    await requireAcronymPermission({
      userId: user.id,
      acronymId: application.acronymId,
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
      name: input.name.trim(),
      slug,
      description: input.description?.trim() || null,
      visibility: normalizeVisibility(input.visibility),
      projects: input.projectId ? {
        set: [{ id: input.projectId }]
      } : { set: [] },
      environments: input.environments ? {
        deleteMany: {},
        create: input.environments.map(({ infraTargetId, ...rest }) => ({
          ...rest,
          infraTargetId: infraTargetId || null,
        }))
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
    include: { acronym: true },
  })
  if (!application) {
    throw new Error("Aplicação não encontrada.")
  }

  if (!isAdmin && application.acronymId) {
    await requireAcronymPermission({
      userId: user.id,
      acronymId: application.acronymId,
      anyOf: ["application.delete"],
      actionLabel: "excluir aplicações",
    })
  }

  await prisma.application.delete({
    where: { id },
  })

  revalidatePath("/applications")
}

// Removed duplicate updateProject and deleteProject as they are managed in project-actions.ts


export async function listApplicationsByAcronyms(params: { acronymIds: string[]; excludeProjectId?: string; query?: string }) {
  const user = await getSessionUser()
  const isAdmin = (user as any)?.role === "admin"
  const membershipAcronymIds = isAdmin ? [] : await getMembershipAcronymIds(user.id)

  // If not admin, ensure user has membership in at least one of the requested acronyms
  if (!isAdmin) {
    const hasAny = params.acronymIds.some((id) => membershipAcronymIds.includes(id))
    if (!hasAny) {
      throw new Error("Acesso negado: sem permissão nas siglas informadas.")
    }
  }

  const where: any = {
    acronym: {
      id: { in: params.acronymIds }
    }
  }

  if (params.excludeProjectId) {
    where.projects = { none: { id: params.excludeProjectId } }
  }

  if (params.query && params.query.trim()) {
    const q = params.query.trim()
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { slug: { contains: q, mode: "insensitive" } }
    ]
  }

  const apps = await prisma.application.findMany({
    where,
    include: {
      projects: {
        select: { id: true, name: true, acronyms: true }
      },
      acronym: {
        select: { id: true, code: true }
      }
    },
    orderBy: { name: "asc" }
  })

  return apps.map((a) => ({
    id: a.id,
    name: a.name,
    slug: a.slug,
    visibility: a.visibility,
    acronym: a.acronym,
    projects: a.projects.map(p => ({
      id: p.id,
      name: p.name,
      acronyms: p.acronyms || []
    }))
  }))
}

export async function associateApplicationToProject(input: { applicationId: string; projectId: string }) {
  const user = await getSessionUser()
  const isAdmin = (user as any)?.role === "admin"

  const targetProject = await prisma.project.findUnique({
    where: { id: input.projectId },
    select: { id: true, acronyms: { select: { id: true } } }
  })
  if (!targetProject) {
    throw new Error("Projeto destino não encontrado.")
  }

  const application = await prisma.application.findUnique({
    where: { id: input.applicationId },
    include: { acronym: true }
  })
  if (!application) {
    throw new Error("Aplicação não encontrada.")
  }

  if (!isAdmin && application.acronymId) {
    await requireAcronymPermission({
      userId: user.id,
      acronymId: application.acronymId,
      anyOf: ["application.edit", "application.create"],
      actionLabel: "associar aplicações",
    })
  }

  await prisma.application.update({
    where: { id: input.applicationId },
    data: {
      projects: {
        connect: { id: input.projectId }
      }
    }
  })

  revalidatePath("/applications")
  revalidatePath(`/projects/${input.projectId}`)
}

export async function disassociateApplicationFromProject(input: { applicationId: string; projectId: string }) {
  const user = await getSessionUser()
  const isAdmin = (user as any)?.role === "admin"

  const application = await prisma.application.findUnique({
    where: { id: input.applicationId },
    include: {
      acronym: true,
      projects: { select: { id: true } }
    }
  })
  if (!application) {
    throw new Error("Aplicação não encontrada.")
  }

  const belongsToProject = application.projects.some(p => p.id === input.projectId)
  if (!belongsToProject) {
    throw new Error("A aplicação não pertence a este projeto.")
  }

  if (!isAdmin && application.acronymId) {
    await requireAcronymPermission({
      userId: user.id,
      acronymId: application.acronymId,
      anyOf: ["application.edit"],
      actionLabel: "desassociar aplicações",
    })
  }

  await prisma.application.update({
    where: { id: input.applicationId },
    data: {
      projects: {
        disconnect: { id: input.projectId }
      }
    }
  })

  revalidatePath("/applications")
  revalidatePath(`/projects/${input.projectId}`)
}
