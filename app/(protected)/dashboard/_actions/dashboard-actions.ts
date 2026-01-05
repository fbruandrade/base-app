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

  // Buscar siglas onde o usuário está na equipe de sustentação ou de projeto
  // O usuário é identificado pelo nome ou email na tabela de membros (simplificação baseada no schema)
  // No schema real, deveríamos ter uma relação direta por ID de usuário se disponível
  
  const userEmail = session.user.email;
  const userName = session.user.name;

  return await prisma.acronym.findMany({
    where: {
      OR: [
        {
          sustainabilityTeam: {
            some: {
              OR: [
                { username: userEmail },
                { name: userName }
              ]
            }
          }
        },
        {
          projectTeam: {
            some: {
              OR: [
                { username: userEmail },
                { name: userName }
              ]
            }
          }
        }
      ]
    },
    include: {
      sustainabilityTeam: true,
      projectTeam: true,
    },
    orderBy: {
      code: 'asc'
    }
  });
}
