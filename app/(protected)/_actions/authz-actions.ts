"use server"

import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { cacheGetJson, cacheSetJson } from "@/lib/cache";
import {
  getEffectivePermissionKeys,
  getGlobalAuthzVersion,
  getUserAuthzVersion,
} from "@/lib/authz";
import { getOrgRoleLabel } from "@/lib/org-roles";

type MyAcronym = {
  id: string;
  code: string;
  name: string;
  roleKey: string;
  roleName: string;
};

type MyPermissions = {
  global: string[];
  byAcronym?: Record<string, string[]>;
};

async function getSessionOrThrow() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session?.user) throw new Error("Não autorizado");
  return session;
}

async function getAuthzCacheKey(parts: {
  kind: string;
  userId: string;
  acronymId?: string | null;
}) {
  const [globalV, userV] = await Promise.all([
    getGlobalAuthzVersion(),
    getUserAuthzVersion(parts.userId),
  ]);

  return [
    "authz",
    parts.kind,
    `u:${parts.userId}`,
    `gv:${globalV}`,
    `uv:${userV}`,
    parts.acronymId ? `a:${parts.acronymId}` : null,
  ]
    .filter(Boolean)
    .join(":");
}

export async function getMyAcronyms(): Promise<MyAcronym[]> {
  const session = await getSessionOrThrow();

  const cacheKey = await getAuthzCacheKey({
    kind: "acronyms",
    userId: session.user.id,
  });
  const cached = await cacheGetJson<MyAcronym[]>(cacheKey);
  if (cached) return cached;

  const memberships = await prisma.acronymMembership.findMany({
    where: { userId: session.user.id },
    select: {
      acronym: { select: { id: true, code: true, name: true } },
      role: true,
    },
    orderBy: {
      acronym: { code: "asc" },
    } as any,
  });

  const result = memberships.map((m) => ({
    id: m.acronym.id,
    code: m.acronym.code,
    name: m.acronym.name,
    roleKey: m.role,
    roleName: getOrgRoleLabel(m.role),
  }));

  await cacheSetJson(cacheKey, result, { ttlSeconds: 60 });
  return result;
}

export async function getMyPermissions(acronymId?: string | null): Promise<MyPermissions> {
  const session = await getSessionOrThrow();

  const cacheKey = await getAuthzCacheKey({
    kind: "perms",
    userId: session.user.id,
    acronymId: acronymId ?? null,
  });
  const cached = await cacheGetJson<MyPermissions>(cacheKey);
  if (cached) return cached;

  const global = await getEffectivePermissionKeys({
    userId: session.user.id,
    acronymId: null,
  });

  if (!acronymId) {
    const payload = { global };
    await cacheSetJson(cacheKey, payload, { ttlSeconds: 60 });
    return payload;
  }

  const scoped = await getEffectivePermissionKeys({
    userId: session.user.id,
    acronymId,
  });

  const payload = {
    global,
    byAcronym: {
      [acronymId]: scoped,
    },
  };

  await cacheSetJson(cacheKey, payload, { ttlSeconds: 60 });
  return payload;
}
