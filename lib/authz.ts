import { prisma } from "@/lib/prisma";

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

  const [globalTeamRoles, membershipRole, teamRoles] = await Promise.all([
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
          select: {
            role: {
              select: {
                permissions: { select: { permission: { select: { key: true } } } },
              },
            },
          },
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
  ]);

  const keys = new Set<string>();

  for (const g of globalTeamRoles) {
    for (const rp of g.role.permissions) keys.add(rp.permission.key);
  }

  if (membershipRole?.role) {
    for (const rp of membershipRole.role.permissions) keys.add(rp.permission.key);
  }

  for (const t of teamRoles) {
    for (const rp of t.role.permissions) keys.add(rp.permission.key);
  }

  return [...keys].sort();
}
