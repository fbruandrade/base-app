import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "@/lib/prisma";
import { twoFactor, admin } from "better-auth/plugins";

export const auth = betterAuth({
    database: prismaAdapter(prisma, {
        provider: "postgresql",
    }),
    plugins: [
        twoFactor(),
        admin()
    ],
    emailAndPassword: {
        enabled: true
    },
    user: {
        fields: {
            // @ts-ignore
            role: "role",
        }
    }
});
