"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { revalidatePath } from "next/cache"

async function checkAdmin() {
	const session = await auth.api.getSession({
		headers: await headers(),
	})

	if (!session || (session.user as any).role !== "admin") {
		throw new Error("Não autorizado")
	}
	return session
}

export async function getApplications() {
	try {
		const applications = await prisma.application.findMany({
			include: {
				acronym: {
					select: {
						code: true,
						name: true,
					},
				},
			},
			orderBy: {
				name: 'asc',
			},
		})
		return applications
	} catch (error) {
		console.error("Erro ao buscar aplicações:", error)
		return []
	}
}

export async function getApplicationById(id: string) {
	try {
		const application = await prisma.application.findUnique({
			where: { id },
			include: {
				acronym: true,
				ownership: {
					include: {
						team: true,
					}
				},
				architecture: true,
				environments: {
					include: {
						environment: true,
					}
				},
			},
		})
		return application
	} catch (error) {
		console.error("Erro ao buscar aplicação:", error)
		return null
	}
}

export async function updateApplication(id: string, data: any) {
	await checkAdmin()

	try {
		const updated = await prisma.application.update({
			where: { id },
			data: {
				name: data.name,
				description: data.description,
				businessDomain: data.businessDomain,
				boundedContext: data.boundedContext,
				type: data.type,
				criticality: data.criticality,
				status: data.status,
				currentVersion: data.currentVersion,
				// Adicionar outros campos conforme necessário
			},
		})

		revalidatePath("/applications")
		return { success: true, data: updated }
	} catch (error) {
		console.error("Erro ao atualizar aplicação:", error)
		return { success: false, error: "Erro ao atualizar aplicação" }
	}
}
