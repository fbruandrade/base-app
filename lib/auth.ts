import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "@/lib/prisma";
import { admin, organization, twoFactor } from "better-auth/plugins";
import { ORG_AC, ORG_ROLES } from "@/lib/org-roles";

export const auth = betterAuth({
    database: prismaAdapter(prisma, {
        provider: "postgresql",
    }),
    plugins: [
        twoFactor(),
        admin(),
        organization({
            ac: ORG_AC,
            roles: ORG_ROLES,
            schema: {
                organization: {
                    modelName: "Acronym",
                    fields: {
                        name: "name",
                        slug: "code",
                        logo: "logo",
                        metadata: "metadata",
                        createdAt: "createdAt",
                        updatedAt: "updatedAt",
                    },
                },
                member: {
                    modelName: "AcronymMembership",
                    fields: {
                        organizationId: "acronymId",
                        userId: "userId",
                        role: "role",
                        createdAt: "createdAt",
                    },
                },
                invitation: {
                    modelName: "AcronymInvitation",
                    fields: {
                        organizationId: "acronymId",
                        email: "email",
                        role: "role",
                        status: "status",
                        expiresAt: "expiresAt",
                        createdAt: "createdAt",
                        inviterId: "inviterId",
                    },
                },
                session: {
                    fields: {
                        activeOrganizationId: "activeOrganizationId",
                    },
                },
            },
        }),
    ],
    emailAndPassword: {
        enabled: true
    },
    user: {
        // `better-auth` tipa apenas os campos padrão do usuário.
        // Mantemos o mapeamento de `role` para uso no app, mas liberamos a tipagem aqui.
        fields: {
            role: "role",
        } as any
    }
});
