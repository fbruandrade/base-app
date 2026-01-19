"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { bumpUserAuthzVersion } from "@/lib/authz"
import { revalidatePath } from "next/cache"

async function getSessionOrThrow() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })
  if (!session?.user) throw new Error("Não autorizado")
  return session
}

function requireAdmin(session: Awaited<ReturnType<typeof getSessionOrThrow>>) {
  const isAdmin = (session.user as any)?.role === "admin"
  if (!isAdmin) {
    throw new Error("Acesso negado: apenas administradores podem realizar esta ação.")
  }
}

export async function getMyAcronymMembership(acronymId: string) {
  const session = await getSessionOrThrow()

  const membership = await prisma.acronymMembership.findUnique({
    where: {
      acronymId_userId: {
        acronymId,
        userId: session.user.id,
      },
    },
    select: {
      id: true,
      roleId: true,
      role: {
        select: {
          key: true,
          name: true,
        },
      },
    },
  })

  return membership
    ? {
        exists: true as const,
        roleId: membership.roleId,
        roleKey: membership.role.key,
        roleName: membership.role.name,
      }
    : {
        exists: false as const,
        roleId: null,
        roleKey: null,
        roleName: null,
      }
}

export async function updateMyAcronymMembershipRole(input: {
  acronymId: string
  roleId: string
}) {
  const session = await getSessionOrThrow()
  requireAdmin(session)

  const role = await prisma.role.findUnique({
    where: { id: input.roleId },
    select: { id: true },
  })
  if (!role) throw new Error("Perfil inválido")

  await prisma.acronymMembership.upsert({
    where: {
      acronymId_userId: {
        acronymId: input.acronymId,
        userId: session.user.id,
      },
    },
    update: {
      roleId: input.roleId,
    },
    create: {
      acronymId: input.acronymId,
      userId: session.user.id,
      roleId: input.roleId,
    },
  })

  await bumpUserAuthzVersion(session.user.id)

  // Ajuda a atualizar listas que dependem de siglas/permissões.
  revalidatePath("/dashboard")
  revalidatePath("/acronym")
}
