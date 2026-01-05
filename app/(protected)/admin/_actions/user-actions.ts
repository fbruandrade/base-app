"use server"

import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { revalidatePath } from "next/cache"

async function checkAdmin() {
  const session = await auth.api.getSession({
    headers: await headers()
  })
  
  // @ts-ignore
  if (session?.user?.role !== "admin") {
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
  
  // O better-auth admin plugin expõe métodos através do auth.api
  // @ts-ignore
  return await auth.api.listUsers({
    headers: await headers(),
    query: options
  })
}

export async function banUser(userId: string, reason?: string) {
  await checkAdmin()
  // @ts-ignore
  return await auth.api.banUser({
    headers: await headers(),
    body: {
      userId,
      reason
    }
  })
  revalidatePath('/admin/users')
}

export async function unbanUser(userId: string) {
  await checkAdmin()
  // @ts-ignore
  return await auth.api.unbanUser({
    headers: await headers(),
    body: {
      userId
    }
  })
  revalidatePath('/admin/users')
}

export async function setRole(userId: string, role: string) {
  await checkAdmin()
  // @ts-ignore
  return await auth.api.setRole({
    headers: await headers(),
    body: {
      userId,
      role
    }
  })
  revalidatePath('/admin/users')
}

export async function removeUser(userId: string) {
  await checkAdmin()
  // @ts-ignore
  return await auth.api.removeUser({
    headers: await headers(),
    body: {
      userId
    }
  })
  revalidatePath('/admin/users')
}
