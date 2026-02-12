"use server"

import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { Visibility } from "@prisma/client"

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
      acronym: true,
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
  slug: string
  description?: string
  acronymId: string
  visibility: Visibility
  repoUrl?: string
  repoProvider?: string
  infra?: any
}

export async function createProject(data: ProjectInputData) {
  await checkAdmin()
  
  const project = await prisma.project.create({
    data: {
      name: data.name,
      slug: data.slug,
      description: data.description,
      acronymId: data.acronymId,
      visibility: data.visibility,
      repoUrl: data.repoUrl,
      repoProvider: data.repoProvider,
      infra: data.infra,
    }
  })
  
  revalidatePath('/projects')
  return project
}

export async function updateProject(id: string, data: ProjectInputData) {
  await checkAdmin() // Por enquanto, restringindo a admin. Poderia ser expandido para membros do projeto/sigla.
  
  const project = await prisma.project.update({
    where: { id },
    data: {
      name: data.name,
      slug: data.slug,
      description: data.description,
      acronymId: data.acronymId,
      visibility: data.visibility,
      repoUrl: data.repoUrl,
      repoProvider: data.repoProvider,
      infra: data.infra,
    }
  })
  
  revalidatePath('/projects')
  return project
}

export async function getProjectBySlug(acronymId: string, slug: string) {
  return await prisma.project.findUnique({
    where: {
      acronymId_slug: {
        acronymId,
        slug
      }
    },
    include: {
      acronym: true,
      members: {
        include: {
          user: true
        }
      },
      applications: true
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
      acronym: true,
      members: {
        include: {
          user: true
        }
      },
      applications: true
    }
  })
}
