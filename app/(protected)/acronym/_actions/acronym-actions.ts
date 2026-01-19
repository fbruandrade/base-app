"use server"

import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { getEffectivePermissionKeys } from "@/lib/authz"

async function checkAdmin() {
  const session = await auth.api.getSession({
    headers: await headers()
  })
  
  const role = (session?.user as any)?.role
  if (role !== "admin") {
    throw new Error("Acesso negado: apenas administradores podem realizar esta ação.")
  }
}

async function requireAcronymEdit(acronymId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session?.user) {
    throw new Error("Não autorizado")
  }

  const isAdmin = (session.user as any)?.role === "admin"
  if (isAdmin) return

  const perms = await getEffectivePermissionKeys({
    userId: session.user.id,
    acronymId,
  })

  if (!perms.includes("acronym.edit")) {
    throw new Error("Acesso negado: você não tem permissão para editar esta sigla.")
  }
}

export async function getAcronyms() {
  return await prisma.acronym.findMany({
    include: {
      sustainabilityTeam: true,
      projectTeam: true,
    },
    orderBy: {
      code: 'asc'
    }
  })
}

export async function getAcronymsStats() {
  const total = await prisma.acronym.count()
  const active = await prisma.acronym.count({
    where: { status: 'Ativo' }
  })
  
  return {
    total,
    active
  }
}

export type AcronymUpdateData = {
  code: string;
  name: string;
  identifier?: string;
  description?: string;
  status?: string;
  impact?: string;
  categorization?: string;
  organization?: string;
  type?: string;
  origin?: string;
  implementationDate?: Date;
  company?: string;
  platform?: string;
  family?: string;
  functionalities?: string;
  sustainabilityTeam: { username: string; name: string; phone?: string }[];
  projectTeam: { username: string; name: string; phone?: string }[];
};

export async function createAcronym(data: AcronymUpdateData) {
  await checkAdmin()
  const acronym = await prisma.acronym.create({
    data: {
      code: data.code.toUpperCase(),
      name: data.name,
      identifier: data.identifier,
      description: data.description,
      status: data.status,
      impact: data.impact,
      categorization: data.categorization,
      organization: data.organization,
      type: data.type,
      origin: data.origin,
      implementationDate: data.implementationDate,
      company: data.company,
      platform: data.platform,
      family: data.family,
      functionalities: data.functionalities,
      sustainabilityTeam: {
        create: data.sustainabilityTeam,
      },
      projectTeam: {
        create: data.projectTeam,
      },
    },
    include: {
      sustainabilityTeam: true,
      projectTeam: true,
    }
  })
  revalidatePath('/acronym')
  return acronym
}

export async function updateAcronym(id: string, data: AcronymUpdateData) {
  await requireAcronymEdit(id)
  // Deletar membros antigos e criar novos para simplificar
  await prisma.$transaction([
    prisma.sustainabilityTeamMember.deleteMany({ where: { acronymId: id } }),
    prisma.projectTeamMember.deleteMany({ where: { acronymId: id } }),
    prisma.acronym.update({
      where: { id },
      data: {
        code: data.code.toUpperCase(),
        name: data.name,
        identifier: data.identifier,
        description: data.description,
        status: data.status,
        impact: data.impact,
        categorization: data.categorization,
        organization: data.organization,
        type: data.type,
        origin: data.origin,
        implementationDate: data.implementationDate,
        company: data.company,
        platform: data.platform,
        family: data.family,
        functionalities: data.functionalities,
        sustainabilityTeam: {
          create: data.sustainabilityTeam,
        },
        projectTeam: {
          create: data.projectTeam,
        },
      }
    })
  ])
  
  const updatedAcronym = await prisma.acronym.findUnique({
    where: { id },
    include: {
      sustainabilityTeam: true,
      projectTeam: true,
    }
  })

  revalidatePath('/acronym')
  return updatedAcronym!
}

export async function getAcronymById(id: string) {
  return await prisma.acronym.findUnique({
    where: { id },
    include: {
      sustainabilityTeam: true,
      projectTeam: true,
    }
  })
}

export async function getAcronymByCode(code: string) {
  return await prisma.acronym.findUnique({
    where: { code: code.toUpperCase() },
    include: {
      sustainabilityTeam: true,
      projectTeam: true,
    }
  })
}

export async function deleteAcronym(id: string) {
  await checkAdmin()
  await prisma.acronym.delete({
    where: { id }
  })
  revalidatePath('/acronym')
}

