"use server"

import { prisma } from "@/lib/prisma"

export async function getAcronyms() {
    try {
        const acronyms = await prisma.acronym.findMany({
            select: {
                id: true,
                code: true,
                name: true,
            },
            orderBy: {
                code: 'asc',
            },
        })
        return acronyms
    } catch (error) {
        console.error("Erro ao buscar siglas:", error)
        return []
    }
}
