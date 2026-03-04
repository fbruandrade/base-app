/*
  Warnings:

  - You are about to drop the `project_team_member` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `sustainability_team_member` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "Visibility" AS ENUM ('INTERNAL', 'PRIVATE');

-- CreateEnum
CREATE TYPE "ApiExposureType" AS ENUM ('DIRECT', 'GATEWAY');

-- CreateEnum
CREATE TYPE "EnvironmentType" AS ENUM ('TI', 'TI_2', 'HML', 'HML_2', 'PREPROD', 'PROD');

-- CreateEnum
CREATE TYPE "ProjectMemberRole" AS ENUM ('IT_RESPONSIBLE', 'BUSINESS_RESPONSIBLE');

-- DropForeignKey
ALTER TABLE "project_team_member" DROP CONSTRAINT "project_team_member_acronymId_fkey";

-- DropForeignKey
ALTER TABLE "sustainability_team_member" DROP CONSTRAINT "sustainability_team_member_acronymId_fkey";

-- AlterTable
ALTER TABLE "acronym" ADD COLUMN     "logo" TEXT,
ADD COLUMN     "metadata" TEXT;

-- AlterTable
ALTER TABLE "session" ADD COLUMN     "activeOrganizationId" TEXT;

-- DropTable
DROP TABLE "project_team_member";

-- DropTable
DROP TABLE "sustainability_team_member";

-- CreateTable
CREATE TABLE "acronym_invitation" (
    "id" TEXT NOT NULL,
    "acronymId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "expiresAt" TIMESTAMP(3),
    "inviterId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "acronym_invitation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "visibility" "Visibility" NOT NULL DEFAULT 'INTERNAL',
    "repoUrl" TEXT,
    "repoProvider" TEXT,
    "status" TEXT DEFAULT 'Ativo',
    "infra" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_member" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" "ProjectMemberRole" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "project_member_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "application" (
    "id" TEXT NOT NULL,
    "acronymId" TEXT,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "visibility" "Visibility" NOT NULL DEFAULT 'INTERNAL',
    "repoUrl" TEXT,
    "tags" TEXT[],
    "labels" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "application_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "application_member" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'member',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "application_member_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "application_environment" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "environment" "EnvironmentType" NOT NULL,
    "url" TEXT,
    "ingressClassName" TEXT,
    "cpuRequest" TEXT,
    "cpuLimit" TEXT,
    "memoryRequest" TEXT,
    "memoryLimit" TEXT,
    "config" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "application_environment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "api" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "visibility" "Visibility" NOT NULL DEFAULT 'INTERNAL',
    "protocol" TEXT,
    "version" TEXT,
    "specUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "api_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "api_exposure" (
    "id" TEXT NOT NULL,
    "apiId" TEXT NOT NULL,
    "type" "ApiExposureType" NOT NULL,
    "url" TEXT NOT NULL,
    "environment" "EnvironmentType",
    "gatewayName" TEXT,
    "gatewaySpecUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "api_exposure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_AcronymToProject" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_AcronymToProject_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_ApplicationToProject" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_ApplicationToProject_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "acronym_invitation_acronymId_idx" ON "acronym_invitation"("acronymId");

-- CreateIndex
CREATE INDEX "acronym_invitation_email_idx" ON "acronym_invitation"("email");

-- CreateIndex
CREATE UNIQUE INDEX "project_slug_key" ON "project"("slug");

-- CreateIndex
CREATE INDEX "project_member_userId_idx" ON "project_member"("userId");

-- CreateIndex
CREATE INDEX "project_member_projectId_idx" ON "project_member"("projectId");

-- CreateIndex
CREATE UNIQUE INDEX "project_member_projectId_userId_role_key" ON "project_member"("projectId", "userId", "role");

-- CreateIndex
CREATE UNIQUE INDEX "application_slug_key" ON "application"("slug");

-- CreateIndex
CREATE INDEX "application_acronymId_idx" ON "application"("acronymId");

-- CreateIndex
CREATE INDEX "application_member_userId_idx" ON "application_member"("userId");

-- CreateIndex
CREATE INDEX "application_member_applicationId_idx" ON "application_member"("applicationId");

-- CreateIndex
CREATE UNIQUE INDEX "application_member_applicationId_userId_key" ON "application_member"("applicationId", "userId");

-- CreateIndex
CREATE INDEX "application_environment_applicationId_idx" ON "application_environment"("applicationId");

-- CreateIndex
CREATE UNIQUE INDEX "application_environment_applicationId_environment_key" ON "application_environment"("applicationId", "environment");

-- CreateIndex
CREATE INDEX "api_applicationId_idx" ON "api"("applicationId");

-- CreateIndex
CREATE UNIQUE INDEX "api_applicationId_slug_key" ON "api"("applicationId", "slug");

-- CreateIndex
CREATE INDEX "api_exposure_apiId_idx" ON "api_exposure"("apiId");

-- CreateIndex
CREATE INDEX "_AcronymToProject_B_index" ON "_AcronymToProject"("B");

-- CreateIndex
CREATE INDEX "_ApplicationToProject_B_index" ON "_ApplicationToProject"("B");

-- AddForeignKey
ALTER TABLE "acronym_invitation" ADD CONSTRAINT "acronym_invitation_acronymId_fkey" FOREIGN KEY ("acronymId") REFERENCES "acronym"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "acronym_invitation" ADD CONSTRAINT "acronym_invitation_inviterId_fkey" FOREIGN KEY ("inviterId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_member" ADD CONSTRAINT "project_member_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_member" ADD CONSTRAINT "project_member_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application" ADD CONSTRAINT "application_acronymId_fkey" FOREIGN KEY ("acronymId") REFERENCES "acronym"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_member" ADD CONSTRAINT "application_member_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "application"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_member" ADD CONSTRAINT "application_member_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_environment" ADD CONSTRAINT "application_environment_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "application"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api" ADD CONSTRAINT "api_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "application"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api_exposure" ADD CONSTRAINT "api_exposure_apiId_fkey" FOREIGN KEY ("apiId") REFERENCES "api"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_AcronymToProject" ADD CONSTRAINT "_AcronymToProject_A_fkey" FOREIGN KEY ("A") REFERENCES "acronym"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_AcronymToProject" ADD CONSTRAINT "_AcronymToProject_B_fkey" FOREIGN KEY ("B") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ApplicationToProject" ADD CONSTRAINT "_ApplicationToProject_A_fkey" FOREIGN KEY ("A") REFERENCES "application"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ApplicationToProject" ADD CONSTRAINT "_ApplicationToProject_B_fkey" FOREIGN KEY ("B") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
