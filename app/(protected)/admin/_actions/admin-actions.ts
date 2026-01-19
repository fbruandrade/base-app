"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"

async function checkAdmin() {
  const session = await auth.api.getSession({
    headers: await headers()
  })
  
  const role = (session?.user as any)?.role
  if (role !== "admin") {
    throw new Error("Acesso negado: apenas administradores podem ver estas informações.")
  }
}

export async function getAdminStats() {
  await checkAdmin()

  const [totalUsers, totalAcronyms, activeAcronyms, totalSessions] = await Promise.all([
    prisma.user.count(),
    prisma.acronym.count(),
    prisma.acronym.count({ where: { status: 'Ativo' } }),
    prisma.session.count({
      where: {
        expiresAt: {
          gt: new Date()
        }
      }
    })
  ])

  return {
    totalUsers,
    totalAcronyms,
    activeAcronyms,
    totalSessions
  }
}

export async function getRecentUsers() {
  await checkAdmin()

  return await prisma.user.findMany({
    take: 5,
    orderBy: {
      createdAt: 'desc'
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      image: true
    }
  })
}
