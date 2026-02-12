import { prisma } from "@/lib/prisma";
import { ALL_ORG_PERMISSION_KEYS, getOrgRolePermissionKeys } from "@/lib/org-roles";

export type PermissionKey = string;

const AUTHZ_META_KEY = "rbac";

export async function getGlobalAuthzVersion(): Promise<number> {
  const meta = await prisma.authzMeta.upsert({
    where: { key: AUTHZ_META_KEY },
    create: { key: AUTHZ_META_KEY, version: 0 },
    update: {},
    select: { version: true },
  });

  return meta.version;
}

export async function bumpGlobalAuthzVersion() {
  await prisma.authzMeta.upsert({
    where: { key: AUTHZ_META_KEY },
    create: { key: AUTHZ_META_KEY, version: 1 },
    update: { version: { increment: 1 } },
  });
}

export async function bumpUserAuthzVersion(userId: string) {
  await prisma.user.update({
    where: { id: userId },
    data: { authzVersion: { increment: 1 } },
  });
}

export async function getUserAuthzVersion(userId: string): Promise<number> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { authzVersion: true },
  });
  return user?.authzVersion ?? 0;
}

export async function getEffectivePermissionKeys(input: {
  userId: string;
  acronymId?: string | null;
}): Promise<PermissionKey[]> {
  const { userId, acronymId } = input;

  const [globalTeamRoles, membershipRole, teamRoles, user] = await Promise.all([
    prisma.globalTeamMember.findMany({
      where: { userId },
      select: {
        role: {
          select: {
            permissions: { select: { permission: { select: { key: true } } } },
          },
        },
      },
    }),
    acronymId
      ? prisma.acronymMembership.findUnique({
          where: { acronymId_userId: { acronymId, userId } },
          select: { role: true },
        })
      : null,
    acronymId
      ? prisma.acronymTeamMember.findMany({
          where: { userId, team: { acronymId } },
          select: {
            role: {
              select: {
                permissions: { select: { permission: { select: { key: true } } } },
              },
            },
          },
        })
      : [],
    prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    }),
  ]);

  const keys = new Set<string>();

  const globalRole = user?.role ?? null;
  const globalRoleKey = globalRole === "user" ? "standard_user" : globalRole;

  const globalRolePermissions = globalRoleKey
    ? await prisma.role.findUnique({
        where: { key: globalRoleKey },
        select: {
          permissions: { select: { permission: { select: { key: true } } } },
        },
      })
    : null;

  const addReadOnlyOrgPermissions = () => {
    for (const k of ALL_ORG_PERMISSION_KEYS) {
      if (k.endsWith(".read")) keys.add(k);
    }
  };

  if (globalRole !== "admin") {
    addReadOnlyOrgPermissions();
  }

  if (globalRole === "admin") {
    for (const k of ALL_ORG_PERMISSION_KEYS) keys.add(k);
    keys.add("admin.roles.manage");
    keys.add("admin.group_mapping.manage");
  } else if (globalRole === "governance") {
    keys.add("acronym.team.manage");
    keys.add("admin.group_mapping.manage");
  }

  if (globalRolePermissions) {
    for (const rp of globalRolePermissions.permissions) keys.add(rp.permission.key);
  }

  for (const g of globalTeamRoles) {
    for (const rp of g.role.permissions) keys.add(rp.permission.key);
  }

  if (membershipRole?.role) {
    for (const k of getOrgRolePermissionKeys(membershipRole.role)) keys.add(k);
  }

  for (const t of teamRoles) {
    for (const rp of t.role.permissions) keys.add(rp.permission.key);
  }

  return [...keys].sort();
}
