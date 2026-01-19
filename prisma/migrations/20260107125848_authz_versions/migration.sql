-- AlterTable
ALTER TABLE "user" ADD COLUMN     "authzVersion" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "authz_meta" (
    "key" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "authz_meta_pkey" PRIMARY KEY ("key")
);
