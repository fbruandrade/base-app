"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { revalidatePath } from "next/cache"

async function requireAdmin() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session?.user) {
    throw new Error("Não autorizado")
  }

  const role = (session.user as any).role
  if (role !== "admin") {
    throw new Error("Acesso negado: apenas administradores podem realizar esta ação.")
  }

  return session.user
}

export async function listInfraTargets() {
  await requireAdmin()
  return prisma.infraTarget.findMany({
    orderBy: { name: "asc" },
    include: {
      provider: {
        select: { id: true, name: true, slug: true, icon: true },
      },
      _count: {
        select: { applicationEnvironments: true },
      },
    },
  })
}

export async function getInfraTarget(id: string) {
  await requireAdmin()
  return prisma.infraTarget.findUnique({
    where: { id },
    include: {
      provider: true,
      _count: {
        select: { applicationEnvironments: true },
      },
    },
  })
}

export async function createInfraTarget(data: {
  name: string
  slug: string
  providerId: string
  description?: string
  region?: string
  cloudAccount?: string
  apiEndpoint?: string
  metadata?: any
}) {
  await requireAdmin()

  const target = await prisma.infraTarget.create({
    data: {
      name: data.name,
      slug: data.slug,
      providerId: data.providerId,
      description: data.description,
      region: data.region,
      cloudAccount: data.cloudAccount,
      apiEndpoint: data.apiEndpoint,
      metadata: data.metadata,
    },
  })

  revalidatePath("/admin/infra")
  return target
}

export async function updateInfraTarget(
  id: string,
  data: {
    name?: string
    slug?: string
    providerId?: string
    description?: string
    region?: string
    cloudAccount?: string
    apiEndpoint?: string
    metadata?: any
    isActive?: boolean
  }
) {
  await requireAdmin()

  const target = await prisma.infraTarget.update({
    where: { id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.slug !== undefined && { slug: data.slug }),
      ...(data.providerId !== undefined && { providerId: data.providerId }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.region !== undefined && { region: data.region }),
      ...(data.cloudAccount !== undefined && { cloudAccount: data.cloudAccount }),
      ...(data.apiEndpoint !== undefined && { apiEndpoint: data.apiEndpoint }),
      ...(data.metadata !== undefined && { metadata: data.metadata }),
      ...(data.isActive !== undefined && { isActive: data.isActive }),
    },
  })

  revalidatePath("/admin/infra")
  return target
}

export async function deleteInfraTarget(id: string) {
  await requireAdmin()

  const target = await prisma.infraTarget.findUnique({
    where: { id },
    include: {
      _count: {
        select: { applicationEnvironments: true },
      },
    },
  })

  if (!target) throw new Error("Target não encontrado.")

  if (target._count.applicationEnvironments > 0) {
    throw new Error(
      `Não é possível remover: existem ${target._count.applicationEnvironments} ambiente(s) vinculado(s) a este target.`
    )
  }

  await prisma.infraTarget.delete({ where: { id } })
  revalidatePath("/admin/infra")
}

export async function getInfraTargetsForSelect() {
  return prisma.infraTarget.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      region: true,
      provider: {
        select: { id: true, name: true, slug: true },
      },
    },
  })
}
