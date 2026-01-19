"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { bumpUserAuthzVersion, getEffectivePermissionKeys } from "@/lib/authz"

async function getSessionOrThrow() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })
  if (!session?.user) throw new Error("Não autorizado")
  return session
}

async function isGlobalGovernance(userId: string) {
  const membership = await prisma.globalTeamMember.findFirst({
    where: {
      userId,
      team: {
        slug: "governance",
      },
    },
    select: { id: true },
  })

  return !!membership
}

async function canManageAcronymTeams(input: {
  userId: string
  isAdmin: boolean
  acronymId: string
}) {
  if (input.isAdmin) return true

  // Mantém o atalho para governança global (MVP)
  if (await isGlobalGovernance(input.userId)) return true

  // Verificação por permissão efetiva (global + por sigla)
  const perms = await getEffectivePermissionKeys({
    userId: input.userId,
    acronymId: input.acronymId,
  })

  return perms.includes("acronym.team.manage")
}

export async function canManageTeams() {
  const session = await getSessionOrThrow()
  const isAdmin = (session.user as any)?.role === "admin"

  // Compat: essa função é usada como “flag global” no client,
  // mas a autorização real é verificada nas actions com `acronymId`.
  // Aqui retornamos true apenas se for admin ou governança global.
  if (isAdmin) return true
  return await isGlobalGovernance(session.user.id)
}

export async function listAcronymTeams(acronymId: string) {
  await getSessionOrThrow()

  return prisma.acronymTeam.findMany({
    where: { acronymId },
    include: {
      members: {
        include: {
          user: { select: { id: true, name: true, email: true } },
          role: { select: { id: true, key: true, name: true } },
        },
        orderBy: { createdAt: "asc" },
      },
    },
    orderBy: { name: "asc" },
  })
}

export async function listRoles() {
  await getSessionOrThrow()

  return prisma.role.findMany({
    orderBy: [{ isSystem: "desc" }, { name: "asc" }],
    select: { id: true, key: true, name: true },
  })
}

export async function searchUsers(query: string) {
  await getSessionOrThrow()

  const q = query.trim()
  if (q.length < 2) return []

  return prisma.user.findMany({
    where: {
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
      ],
    },
    select: { id: true, name: true, email: true },
    take: 10,
  })
}

export async function createAcronymTeam(input: {
  acronymId: string
  name: string
  type?: string
}) {
  const session = await getSessionOrThrow()
  const isAdmin = (session.user as any)?.role === "admin"

  const allowed = await canManageAcronymTeams({
    userId: session.user.id,
    isAdmin,
    acronymId: input.acronymId,
  })
  if (!allowed) throw new Error("Acesso negado")

  return prisma.acronymTeam.create({
    data: {
      acronymId: input.acronymId,
      name: input.name.trim(),
      type: input.type?.trim() || null,
    },
  })
}

export async function addAcronymTeamMember(input: {
  teamId: string
  userId: string
  roleId: string
}) {
  const session = await getSessionOrThrow()
  const isAdmin = (session.user as any)?.role === "admin"

  const team = await prisma.acronymTeam.findUnique({
    where: { id: input.teamId },
    select: { id: true, acronymId: true },
  })
  if (!team) throw new Error("Time não encontrado")

  const allowed = await canManageAcronymTeams({
    userId: session.user.id,
    isAdmin,
    acronymId: team.acronymId,
  })
  if (!allowed) throw new Error("Acesso negado")

  const developerRole = await prisma.role.findUnique({
    where: { key: "developer" },
    select: { id: true },
  })
  if (!developerRole) {
    throw new Error("Configuração inválida: papel 'developer' não encontrado")
  }

  await prisma.$transaction([
    prisma.acronymTeamMember.upsert({
      where: {
        teamId_userId: {
          teamId: input.teamId,
          userId: input.userId,
        },
      },
      update: {
        roleId: input.roleId,
      },
      create: {
        teamId: input.teamId,
        userId: input.userId,
        roleId: input.roleId,
      },
    }),
    // Garantir que ao entrar em um time, o usuário fique associado à sigla.
    prisma.acronymMembership.upsert({
      where: {
        acronymId_userId: {
          acronymId: team.acronymId,
          userId: input.userId,
        },
      },
      update: {},
      create: {
        acronymId: team.acronymId,
        userId: input.userId,
        // regra: entra como developer por padrão (papel na sigla)
        roleId: developerRole.id,
      },
    }),
  ])

  await bumpUserAuthzVersion(input.userId)
}

export async function removeAcronymTeamMember(input: { teamId: string; userId: string }) {
  const session = await getSessionOrThrow()
  const isAdmin = (session.user as any)?.role === "admin"

  const team = await prisma.acronymTeam.findUnique({
    where: { id: input.teamId },
    select: { acronymId: true },
  })
  if (!team) throw new Error("Time não encontrado")

  const allowed = await canManageAcronymTeams({
    userId: session.user.id,
    isAdmin,
    acronymId: team.acronymId,
  })
  if (!allowed) throw new Error("Acesso negado")

  await prisma.acronymTeamMember.delete({
    where: {
      teamId_userId: {
        teamId: input.teamId,
        userId: input.userId,
      },
    },
  })

  await bumpUserAuthzVersion(input.userId)
}
