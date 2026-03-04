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

export async function listInfraProviders() {
  await requireAdmin()
  return prisma.infraProvider.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: { targets: true },
      },
    },
  })
}

export async function getInfraProvider(id: string) {
  await requireAdmin()
  return prisma.infraProvider.findUnique({
    where: { id },
    include: {
      _count: {
        select: { targets: true },
      },
    },
  })
}

export async function createInfraProvider(data: {
  name: string
  slug: string
  icon?: string
  description?: string
}) {
  await requireAdmin()

  const provider = await prisma.infraProvider.create({
    data: {
      name: data.name,
      slug: data.slug,
      icon: data.icon,
      description: data.description,
    },
  })

  revalidatePath("/admin/infra")
  return provider
}

export async function updateInfraProvider(
  id: string,
  data: {
    name?: string
    slug?: string
    icon?: string
    description?: string
    isActive?: boolean
  }
) {
  await requireAdmin()

  const provider = await prisma.infraProvider.update({
    where: { id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.slug !== undefined && { slug: data.slug }),
      ...(data.icon !== undefined && { icon: data.icon }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.isActive !== undefined && { isActive: data.isActive }),
    },
  })

  revalidatePath("/admin/infra")
  return provider
}

export async function deleteInfraProvider(id: string) {
  await requireAdmin()

  const provider = await prisma.infraProvider.findUnique({
    where: { id },
    include: {
      _count: {
        select: { targets: true },
      },
    },
  })

  if (!provider) throw new Error("Provider não encontrado.")

  if (provider._count.targets > 0) {
    throw new Error(
      `Não é possível remover: existem ${provider._count.targets} target(s) vinculado(s) a este provider.`
    )
  }

  await prisma.infraProvider.delete({ where: { id } })
  revalidatePath("/admin/infra")
}
