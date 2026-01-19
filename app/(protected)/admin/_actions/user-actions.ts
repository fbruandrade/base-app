"use server"

import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { revalidatePath } from "next/cache"

async function checkAdmin() {
  const session = await auth.api.getSession({
    headers: await headers()
  })
  
  const role = (session?.user as any)?.role
  if (role !== "admin") {
    throw new Error("Acesso negado: apenas administradores podem realizar estas ações.")
  }
}

export async function listUsers(options: { 
  limit?: number, 
  offset?: number, 
  searchField?: string, 
  searchOperator?: string, 
  searchValue?: string 
}) {
  await checkAdmin()
  
  // O better-auth admin plugin expõe métodos através do auth.api (tipagem pode variar por versão)
  const api = auth.api as any
  return await api.listUsers({
    headers: await headers(),
    query: options
  })
}

export async function banUser(userId: string, reason?: string) {
  await checkAdmin()
  const api = auth.api as any
  const result = await api.banUser({
    headers: await headers(),
    body: {
      userId,
      reason
    }
  })
  revalidatePath('/admin/users')
  return result
}

export async function unbanUser(userId: string) {
  await checkAdmin()
  const api = auth.api as any
  const result = await api.unbanUser({
    headers: await headers(),
    body: {
      userId
    }
  })
  revalidatePath('/admin/users')
  return result
}

export async function setRole(userId: string, role: string) {
  await checkAdmin()
  const api = auth.api as any
  const result = await api.setRole({
    headers: await headers(),
    body: {
      userId,
      role
    }
  })
  revalidatePath('/admin/users')
  return result
}

export async function removeUser(userId: string) {
  await checkAdmin()
  const api = auth.api as any
  const result = await api.removeUser({
    headers: await headers(),
    body: {
      userId
    }
  })
  revalidatePath('/admin/users')
  return result
}
