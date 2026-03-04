-- AlterTable
ALTER TABLE "application_environment" ADD COLUMN     "infraTargetId" TEXT;

-- CreateTable
CREATE TABLE "infra_provider" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "icon" TEXT,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "infra_provider_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "infra_target" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "description" TEXT,
    "region" TEXT,
    "cloudAccount" TEXT,
    "apiEndpoint" TEXT,
    "metadata" JSONB,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "infra_target_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "infra_provider_slug_key" ON "infra_provider"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "infra_target_slug_key" ON "infra_target"("slug");

-- CreateIndex
CREATE INDEX "infra_target_providerId_idx" ON "infra_target"("providerId");

-- CreateIndex
CREATE INDEX "application_environment_infraTargetId_idx" ON "application_environment"("infraTargetId");

-- AddForeignKey
ALTER TABLE "application_environment" ADD CONSTRAINT "application_environment_infraTargetId_fkey" FOREIGN KEY ("infraTargetId") REFERENCES "infra_target"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "infra_target" ADD CONSTRAINT "infra_target_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "infra_provider"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
