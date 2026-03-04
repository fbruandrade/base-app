"use server"

import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { Visibility, ProjectMemberRole } from "@prisma/client"
import { slugify } from "@/lib/slug"

async function checkAdmin() {
  const session = await auth.api.getSession({
    headers: await headers()
  })
  
  const role = (session?.user as any)?.role
  if (role !== "admin") {
    throw new Error("Acesso negado: apenas administradores podem realizar esta ação.")
  }
}

export async function getProjects() {
  return await prisma.project.findMany({
    include: {
      acronyms: true,
      _count: {
        select: {
          members: true,
          applications: true
        }
      }
    },
    orderBy: {
      name: 'asc'
    }
  })
}

export type ProjectInputData = {
  name: string
  slug?: string
  description?: string
  acronymIds: string[]
  visibility: Visibility
  status?: string
  repoUrl?: string
  repoProvider?: string
  infra?: any
  itResponsibleIds?: string[]
  businessResponsibleIds?: string[]
}

export async function createProject(data: ProjectInputData) {
  await checkAdmin()
  
  const finalSlug = data.slug || slugify(data.name)
  
  const memberCreates = [
    ...(data.itResponsibleIds || []).map(userId => ({
      userId,
      role: ProjectMemberRole.IT_RESPONSIBLE,
    })),
    ...(data.businessResponsibleIds || []).map(userId => ({
      userId,
      role: ProjectMemberRole.BUSINESS_RESPONSIBLE,
    })),
  ]
  
  const project = await prisma.project.create({
    data: {
      name: data.name,
      slug: finalSlug,
      description: data.description?.trim() || null,
      visibility: data.visibility,
      status: data.status || "Ativo",
      repoUrl: data.repoUrl?.trim() || null,
      repoProvider: data.repoProvider?.trim() || null,
      infra: data.infra,
      acronyms: {
        connect: data.acronymIds.map(id => ({ id }))
      },
      members: memberCreates.length > 0 ? { create: memberCreates } : undefined,
    }
  })
  
  revalidatePath('/projects')
  return project
}

export async function updateProject(id: string, data: ProjectInputData) {
  await checkAdmin()
  
  const finalSlug = data.slug || slugify(data.name)
  
  const memberCreates = [
    ...(data.itResponsibleIds || []).map(userId => ({
      userId,
      role: ProjectMemberRole.IT_RESPONSIBLE,
    })),
    ...(data.businessResponsibleIds || []).map(userId => ({
      userId,
      role: ProjectMemberRole.BUSINESS_RESPONSIBLE,
    })),
  ]
  
  const project = await prisma.project.update({
    where: { id },
    data: {
      name: data.name.trim(),
      slug: finalSlug,
      description: data.description?.trim() || null,
      visibility: data.visibility,
      status: data.status || "Ativo",
      repoUrl: data.repoUrl?.trim() || null,
      repoProvider: data.repoProvider?.trim() || null,
      infra: data.infra,
      acronyms: {
        set: data.acronymIds.map(id => ({ id }))
      },
      members: {
        deleteMany: {},
        create: memberCreates,
      },
    },
    include: {
      acronyms: true,
      members: {
        include: {
          user: true
        }
      },
      applications: {
        include: {
          acronym: true
        }
      }
    }
  })
  
  revalidatePath('/projects')
  revalidatePath(`/projects/${id}`)
  return project
}

export async function getProjectBySlug(slug: string) {
  return await prisma.project.findUnique({
    where: {
      slug
    },
    include: {
      acronyms: true,
      members: {
        include: {
          user: true
        }
      },
      applications: {
        include: {
          acronym: true
        }
      }
    }
  })
}

export async function deleteProject(id: string) {
  await checkAdmin()
  
  await prisma.project.delete({
    where: { id }
  })
  
  revalidatePath('/projects')
}

export async function getProjectById(id: string) {
  return await prisma.project.findUnique({
    where: { id },
    include: {
      acronyms: true,
      members: {
        include: {
          user: true
        }
      },
      applications: {
        include: {
          acronym: true
        }
      }
    }
  })
}
