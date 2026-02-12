"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { revalidatePath } from "next/cache"
import { bumpGlobalAuthzVersion } from "@/lib/authz"
import { ORG_ROLE_OPTIONS, getOrgRolePermissionKeys } from "@/lib/org-roles"

async function getSessionUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session?.user) {
    throw new Error("Não autorizado")
  }

  return session.user
}

async function isGovernanceMember(userId: string) {
  const member = await prisma.globalTeamMember.findFirst({
    where: {
      userId,
      team: {
        slug: "governance",
      },
    },
    select: { id: true },
  })

  return !!member
}

async function requireAdmin() {
  const user = await getSessionUser()
  const role = (user as any).role
  if (role !== "admin") {
    throw new Error("Acesso negado: apenas administradores podem realizar esta ação.")
  }
  return user
}

async function requireAdminOrGovernanceForGroupMapping() {
  const user = await getSessionUser()
  const role = (user as any).role
  const isAdmin = role === "admin"
  if (isAdmin) return user

  if (role === "governance") return user

  const can = await isGovernanceMember(user.id)
  if (!can) {
    throw new Error("Acesso negado: apenas administradores ou governança podem gerenciar mapeamentos de grupos.")
  }

  return user
}

// --- Roles ---
export async function listRoles() {
  await requireAdmin()
  return prisma.role.findMany({
    orderBy: { key: "asc" },
    include: {
      permissions: {
        include: {
          permission: true,
        },
      },
    },
  })
}

export async function listOrgRoles() {
  await requireAdmin()
  return ORG_ROLE_OPTIONS.map((role) => ({
    key: role.key,
    label: role.label,
    permissionKeys: getOrgRolePermissionKeys(role.key),
  }))
}

export async function createRole(data: { key: string; name: string; description?: string }) {
  await requireAdmin()

  const role = await prisma.role.create({
    data: {
      key: data.key,
      name: data.name,
      description: data.description,
      isSystem: false,
    },
  })

  revalidatePath("/admin/permissions")
  await bumpGlobalAuthzVersion()
  return role
}

export async function updateRole(
  roleId: string,
  data: { name?: string; description?: string }
) {
  await requireAdmin()

  const role = await prisma.role.update({
    where: { id: roleId },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.description !== undefined && { description: data.description }),
    },
  })

  revalidatePath("/admin/permissions")
  await bumpGlobalAuthzVersion()
  return role
}

export async function deleteRole(roleId: string) {
  await requireAdmin()

  const role = await prisma.role.findUnique({
    where: { id: roleId },
    select: { id: true, isSystem: true },
  })

  if (!role) return
  if (role.isSystem) {
    throw new Error("Não é possível remover um papel de sistema.")
  }

  await prisma.role.delete({ where: { id: roleId } })
  revalidatePath("/admin/permissions")
  await bumpGlobalAuthzVersion()
}

export async function setRolePermissions(roleId: string, permissionIds: string[]) {
  await requireAdmin()

  const role = await prisma.role.findUnique({
    where: { id: roleId },
    select: { id: true },
  })

  if (!role) throw new Error("Role não encontrada")

  await prisma.$transaction(async (tx) => {
    await tx.rolePermission.deleteMany({
      where: { roleId },
    })

    if (permissionIds.length > 0) {
      await tx.rolePermission.createMany({
        data: permissionIds.map((permissionId) => ({
          roleId,
          permissionId,
        })),
        skipDuplicates: true,
      })
    }
  })

  revalidatePath("/admin/permissions")
  await bumpGlobalAuthzVersion()
}

// --- Permissions ---
export async function listPermissions() {
  await requireAdmin()
  return prisma.permission.findMany({
    orderBy: { key: "asc" },
  })
}

export async function createPermission(data: { key: string; name: string; description?: string }) {
  await requireAdmin()

  const permission = await prisma.permission.create({
    data: {
      key: data.key,
      name: data.name,
      description: data.description,
    },
  })

  revalidatePath("/admin/permissions")
  await bumpGlobalAuthzVersion()
  return permission
}

export async function updatePermission(
  permissionId: string,
  data: { name?: string; description?: string }
) {
  await requireAdmin()

  const permission = await prisma.permission.update({
    where: { id: permissionId },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.description !== undefined && { description: data.description }),
    },
  })

  revalidatePath("/admin/permissions")
  await bumpGlobalAuthzVersion()
  return permission
}

export async function deletePermission(permissionId: string) {
  await requireAdmin()
  await prisma.permission.delete({ where: { id: permissionId } })
  revalidatePath("/admin/permissions")
  await bumpGlobalAuthzVersion()
}

// --- External groups / mappings (SSO-ready) ---
export async function listExternalGroups() {
  await requireAdminOrGovernanceForGroupMapping()
  return prisma.externalGroup.findMany({
    orderBy: [{ provider: "asc" }, { externalId: "asc" }],
    include: {
      mappings: {
        include: {
          role: true,
          acronym: true,
        },
      },
    },
  })
}

export async function createExternalGroup(data: {
  provider: string
  externalId: string
  name?: string
}) {
  await requireAdminOrGovernanceForGroupMapping()

  const group = await prisma.externalGroup.create({
    data: {
      provider: data.provider,
      externalId: data.externalId,
      name: data.name,
    },
  })

  revalidatePath("/admin/permissions")
  await bumpGlobalAuthzVersion()
  return group
}

export async function deleteExternalGroup(groupId: string) {
  await requireAdminOrGovernanceForGroupMapping()
  await prisma.externalGroup.delete({ where: { id: groupId } })
  revalidatePath("/admin/permissions")
  await bumpGlobalAuthzVersion()
}

export async function createExternalGroupMapping(data: {
  groupId: string
  roleId: string
  acronymId?: string | null
}) {
  await requireAdminOrGovernanceForGroupMapping()

  const mapping = await prisma.externalGroupMapping.create({
    data: {
      groupId: data.groupId,
      roleId: data.roleId,
      acronymId: data.acronymId ?? null,
    },
  })

  revalidatePath("/admin/permissions")
  await bumpGlobalAuthzVersion()
  return mapping
}

export async function deleteExternalGroupMapping(mappingId: string) {
  await requireAdminOrGovernanceForGroupMapping()
  await prisma.externalGroupMapping.delete({ where: { id: mappingId } })
  revalidatePath("/admin/permissions")
  await bumpGlobalAuthzVersion()
}

export async function listAcronymsForMapping() {
  await requireAdminOrGovernanceForGroupMapping()
  return prisma.acronym.findMany({
    orderBy: { code: "asc" },
    select: {
      id: true,
      code: true,
      name: true,
    },
  })
}
