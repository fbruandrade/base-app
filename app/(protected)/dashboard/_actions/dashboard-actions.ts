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

  // Novo modelo: memberships reais por sigla.
  // Mantemos fallback para as equipes legadas enquanto a migração não estiver completa.
  const userEmail = session.user.email;
  const userName = session.user.name;

  return await prisma.acronym.findMany({
    where: {
      OR: [
        {
          memberships: {
            some: {
              userId: session.user.id,
            },
          },
        },
        {
          sustainabilityTeam: {
            some: {
              OR: [{ username: userEmail }, { name: userName }],
            },
          },
        },
        {
          projectTeam: {
            some: {
              OR: [{ username: userEmail }, { name: userName }],
            },
          },
        },
      ],
    },
    include: {
      sustainabilityTeam: true,
      projectTeam: true,
      memberships: {
        where: { userId: session.user.id },
        include: { role: true },
      },
      teams: {
        include: {
          members: {
            where: { userId: session.user.id },
            include: { role: true },
          },
        },
      },
    },
    orderBy: {
      code: "asc",
    },
  });
}
