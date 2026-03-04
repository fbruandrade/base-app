import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const connectionString = process.env.DATABASE_URL;

const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);

const prismaClientSingleton = () => {
  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });
};

declare global {
  var prisma: undefined | ReturnType<typeof prismaClientSingleton>;
}

const existing = globalThis.prisma;

// In development, module reloads can keep an old PrismaClient instance in `globalThis`.
// If the schema/client was regenerated, the old instance may not have delegates for new models
// (e.g. `authzMeta`), causing runtime errors like `Cannot read properties of undefined (reading 'upsert')`.
// When we detect a missing delegate or field, we recreate the client.
const shouldRecreate =
  !!existing &&
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ((existing as any).authzMeta === undefined || (existing as any).application?.fields?.acronymId === undefined || (existing as any).infraProvider === undefined);

export const prisma = !existing || shouldRecreate ? prismaClientSingleton() : existing;

if (process.env.NODE_ENV !== "production") globalThis.prisma = prisma;

export default prisma;
