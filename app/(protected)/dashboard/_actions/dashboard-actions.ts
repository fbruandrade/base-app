"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { revalidatePath } from "next/cache"

export async function getDashboardConfig() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { dashboardConfig: true }
  });

  return user?.dashboardConfig;
}

export async function saveDashboardConfig(config: any) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) throw new Error("Não autorizado");

  await prisma.user.update({
    where: { id: session.user.id },
    data: { dashboardConfig: config }
  });

  revalidatePath('/dashboard');
}

export async function getUserAcronyms() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) return [];

  return await prisma.acronym.findMany({
    where: {
      memberships: {
        some: {
          userId: session.user.id,
        },
      },
    },
    select: {
      id: true,
      code: true,
      name: true,
      status: true,
    },
    orderBy: {
      code: "asc",
    },
  });
}

export async function getDashboardCounts() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) return { projects: 0, applications: 0, apisActive: 0 };

  const user = session.user as any;
  const isAdmin = user?.role === "admin";

  // Buscar IDs de siglas das quais o usuário é membro (para visibilidade PRIVATE)
  const membershipAcronymIds = isAdmin
    ? []
    : (
        await prisma.acronymMembership.findMany({
          where: { userId: session.user.id },
          select: { acronymId: true },
        })
      ).map((m) => m.acronymId);

  // Filtro de visibilidade comum
  const visibilityOr = isAdmin
    ? undefined
    : [
        { visibility: "INTERNAL" as const },
        membershipAcronymIds.length > 0
          ? { visibility: "PRIVATE" as const }
          : null,
      ].filter(Boolean) as any[];

  // Projetos: INTERNAL ou PRIVATE da(s) sigla(s) do usuário
  const projectsWhere: any = {};
  if (visibilityOr) {
    projectsWhere.OR = visibilityOr.map((v: any) =>
      v.visibility === "PRIVATE"
        ? { visibility: "PRIVATE", acronyms: { some: { id: { in: membershipAcronymIds } } } }
        : v
    );
  }
  const projects = await prisma.project.count({ where: projectsWhere });

  // Aplicações: INTERNAL ou PRIVATE com projeto pertencente às siglas do usuário
  const applicationsWhere: any = {};
  if (!isAdmin) {
    const appVisibility: any[] = [{ visibility: "INTERNAL" }];
    if (membershipAcronymIds.length > 0) {
      appVisibility.push({
        visibility: "PRIVATE",
        acronym: { id: { in: membershipAcronymIds } },
      });
    }
    applicationsWhere.OR = appVisibility;
  }
  const applications = await prisma.application.count({ where: applicationsWhere });

  // APIs ativas: consideramos "ativas" as que possuem pelo menos uma exposição (ApiExposure)
  const apisWhere: any = { exposures: { some: {} } };
  if (!isAdmin) {
    const apiVisibility: any[] = [{ visibility: "INTERNAL" }];
    if (membershipAcronymIds.length > 0) {
      apiVisibility.push({
        visibility: "PRIVATE",
        application: { acronym: { id: { in: membershipAcronymIds } } },
      });
    }
    apisWhere.OR = apiVisibility;
  }
  const apisActive = await prisma.api.count({ where: apisWhere });

  return { projects, applications, apisActive };
}
