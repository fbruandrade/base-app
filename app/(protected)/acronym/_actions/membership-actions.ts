"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { bumpUserAuthzVersion } from "@/lib/authz"
import { revalidatePath } from "next/cache"
import { getOrgRoleLabel, ORG_ROLE_OPTIONS } from "@/lib/org-roles"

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
      role: true,
    },
  })

  return membership
    ? {
        exists: true as const,
        roleKey: membership.role,
        roleName: getOrgRoleLabel(membership.role),
      }
    : {
        exists: false as const,
        roleKey: null,
        roleName: null,
      }
}

export async function listOrgRoles() {
  const session = await getSessionOrThrow()
  requireAdmin(session)
  return ORG_ROLE_OPTIONS
}

export async function updateMyAcronymMembershipRole(input: {
  acronymId: string
  roleKey: string
}) {
  const session = await getSessionOrThrow()
  requireAdmin(session)

  const roleKey = input.roleKey.trim()
  const isAllowed = ORG_ROLE_OPTIONS.some((r) => r.key === roleKey)
  if (!isAllowed) throw new Error("Perfil inválido")

  await prisma.acronymMembership.upsert({
    where: {
      acronymId_userId: {
        acronymId: input.acronymId,
        userId: session.user.id,
      },
    },
    update: {
      role: roleKey,
    },
    create: {
      acronymId: input.acronymId,
      userId: session.user.id,
      role: roleKey,
    },
  })

  await bumpUserAuthzVersion(session.user.id)

  // Ajuda a atualizar listas que dependem de siglas/permissões.
  revalidatePath("/dashboard")
  revalidatePath("/acronym")
}
