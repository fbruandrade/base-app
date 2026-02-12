"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { bumpUserAuthzVersion, getEffectivePermissionKeys } from "@/lib/authz"
import { DEFAULT_ORG_ROLE_KEY, ORG_ROLE_OPTIONS } from "@/lib/org-roles"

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
  isGovernance: boolean
  acronymId: string
}) {
  if (input.isAdmin) return true
  if (input.isGovernance) return true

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
  const role = (session.user as any)?.role
  const isAdmin = role === "admin"
  const isGovernance = role === "governance"

  // Compat: essa função é usada como “flag global” no client,
  // mas a autorização real é verificada nas actions com `acronymId`.
  // Aqui retornamos true apenas se for admin ou governança global.
  if (isAdmin || isGovernance) return true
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

  const allowedKeys = ORG_ROLE_OPTIONS.map((role) => role.key)

  return prisma.role.findMany({
    where: { key: { in: allowedKeys } },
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
  const role = (session.user as any)?.role
  const isAdmin = role === "admin"
  const isGovernance = role === "governance"

  const allowed = await canManageAcronymTeams({
    userId: session.user.id,
    isAdmin,
    isGovernance,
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
  const role = (session.user as any)?.role
  const isAdmin = role === "admin"
  const isGovernance = role === "governance"

  const team = await prisma.acronymTeam.findUnique({
    where: { id: input.teamId },
    select: { id: true, acronymId: true },
  })
  if (!team) throw new Error("Time não encontrado")

  const allowed = await canManageAcronymTeams({
    userId: session.user.id,
    isAdmin,
    isGovernance,
    acronymId: team.acronymId,
  })
  if (!allowed) throw new Error("Acesso negado")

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
        // regra: entra como developer por padrao (papel na sigla)
        role: DEFAULT_ORG_ROLE_KEY,
      },
    }),
  ])

  await bumpUserAuthzVersion(input.userId)
}

export async function removeAcronymTeamMember(input: { teamId: string; userId: string }) {
  const session = await getSessionOrThrow()
  const role = (session.user as any)?.role
  const isAdmin = role === "admin"
  const isGovernance = role === "governance"

  const team = await prisma.acronymTeam.findUnique({
    where: { id: input.teamId },
    select: { acronymId: true },
  })
  if (!team) throw new Error("Time não encontrado")

  const allowed = await canManageAcronymTeams({
    userId: session.user.id,
    isAdmin,
    isGovernance,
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
