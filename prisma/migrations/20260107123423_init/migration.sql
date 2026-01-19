-- CreateTable
CREATE TABLE "user" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "emailVerified" BOOLEAN NOT NULL,
    "image" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "role" TEXT,
    "banned" BOOLEAN,
    "banReason" TEXT,
    "banExpires" TIMESTAMP(3),
    "twoFactorEnabled" BOOLEAN,
    "dashboardConfig" JSONB,

    CONSTRAINT "user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "role" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "isSystem" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "role_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "permission" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "permission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "role_permission" (
    "id" TEXT NOT NULL,
    "roleId" TEXT NOT NULL,
    "permissionId" TEXT NOT NULL,

    CONSTRAINT "role_permission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "session" (
    "id" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "token" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "userId" TEXT NOT NULL,
    "impersonatedBy" TEXT,

    CONSTRAINT "session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "account" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "accessToken" TEXT,
    "refreshToken" TEXT,
    "idToken" TEXT,
    "accessTokenExpiresAt" TIMESTAMP(3),
    "refreshTokenExpiresAt" TIMESTAMP(3),
    "scope" TEXT,
    "password" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "verification" (
    "id" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "verification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "twoFactor" (
    "id" TEXT NOT NULL,
    "secret" TEXT NOT NULL,
    "backupCodes" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "twoFactor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "acronym" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "categorization" TEXT,
    "company" TEXT,
    "family" TEXT,
    "functionalities" TEXT,
    "identifier" TEXT,
    "impact" TEXT,
    "implementationDate" TIMESTAMP(3),
    "inclusionDate" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "organization" TEXT,
    "origin" TEXT,
    "platform" TEXT,
    "status" TEXT,
    "type" TEXT,

    CONSTRAINT "acronym_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "acronym_membership" (
    "id" TEXT NOT NULL,
    "acronymId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "roleId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "acronym_membership_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "acronym_team" (
    "id" TEXT NOT NULL,
    "acronymId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "acronym_team_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "acronym_team_member" (
    "id" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "roleId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "acronym_team_member_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "global_team" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "global_team_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "global_team_member" (
    "id" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "roleId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "global_team_member_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "external_group" (
    "id" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "externalId" TEXT NOT NULL,
    "name" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "external_group_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "external_group_mapping" (
    "id" TEXT NOT NULL,
    "groupId" TEXT NOT NULL,
    "roleId" TEXT NOT NULL,
    "acronymId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "external_group_mapping_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "application" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "acronymId" TEXT NOT NULL,
    "businessDomain" TEXT,
    "boundedContext" TEXT,
    "type" TEXT,
    "criticality" TEXT,
    "status" TEXT DEFAULT 'Ativo',
    "currentVersion" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "application_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "environment" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "environment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "application_environment" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "environmentId" TEXT NOT NULL,
    "deployedVersion" TEXT,
    "lastDeployAt" TIMESTAMP(3),

    CONSTRAINT "application_environment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "team" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "contactChannel" TEXT,
    "onCallInfo" TEXT,

    CONSTRAINT "team_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "application_ownership" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "techLead" TEXT,
    "productOwner" TEXT,
    "sla" TEXT,
    "slo" TEXT,
    "sli" TEXT,

    CONSTRAINT "application_ownership_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "application_architecture" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "architectureType" TEXT,
    "runtime" TEXT,
    "language" TEXT,
    "framework" TEXT,
    "stack" TEXT,

    CONSTRAINT "application_architecture_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "architecture_diagram" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "type" TEXT,
    "url" TEXT NOT NULL,

    CONSTRAINT "architecture_diagram_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "application_dependency" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "dependencyType" TEXT,
    "name" TEXT NOT NULL,
    "description" TEXT,

    CONSTRAINT "application_dependency_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "application_infra" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "platform" TEXT,
    "cloudProvider" TEXT,
    "region" TEXT,
    "cluster" TEXT,
    "namespace" TEXT,
    "cpuRequest" TEXT,
    "cpuLimit" TEXT,
    "memoryRequest" TEXT,
    "memoryLimit" TEXT,
    "autoscalingType" TEXT,
    "costEstimate" TEXT,
    "rpo" TEXT,
    "rto" TEXT,

    CONSTRAINT "application_infra_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "application_security" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "dataClassification" TEXT,
    "authenticationType" TEXT,
    "authorizationType" TEXT,
    "identityProvider" TEXT,
    "lastSecurityReview" TIMESTAMP(3),

    CONSTRAINT "application_security_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "application_compliance" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "standard" TEXT NOT NULL,
    "status" TEXT NOT NULL,

    CONSTRAINT "application_compliance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "api" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "type" TEXT,
    "contractUrl" TEXT,
    "version" TEXT,
    "rateLimit" TEXT,

    CONSTRAINT "api_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "event_integration" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "broker" TEXT,
    "topic" TEXT,
    "direction" TEXT,

    CONSTRAINT "event_integration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "application_cicd" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "repoUrl" TEXT,
    "pipelineUrl" TEXT,
    "deployStrategy" TEXT,
    "testTypes" TEXT,
    "coverage" TEXT,
    "qualityGate" TEXT,
    "featureFlags" TEXT,

    CONSTRAINT "application_cicd_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "application_observability" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "logsUrl" TEXT,
    "metricsUrl" TEXT,
    "tracingUrl" TEXT,
    "dashboardUrl" TEXT,

    CONSTRAINT "application_observability_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "incident" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "severity" TEXT NOT NULL,
    "occurredAt" TIMESTAMP(3) NOT NULL,
    "resolvedAt" TIMESTAMP(3),
    "rootCause" TEXT,

    CONSTRAINT "incident_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "application_docs" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "type" TEXT,
    "url" TEXT NOT NULL,

    CONSTRAINT "application_docs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "application_metrics" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "mttr" TEXT,
    "deployFrequency" TEXT,
    "leadTime" TEXT,
    "changeFailureRate" TEXT,
    "reliabilityScore" TEXT,
    "devopsMaturity" TEXT,

    CONSTRAINT "application_metrics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sustainability_team_member" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "acronymId" TEXT NOT NULL,

    CONSTRAINT "sustainability_team_member_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_team_member" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "acronymId" TEXT NOT NULL,

    CONSTRAINT "project_team_member_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_email_key" ON "user"("email");

-- CreateIndex
CREATE UNIQUE INDEX "role_key_key" ON "role"("key");

-- CreateIndex
CREATE UNIQUE INDEX "permission_key_key" ON "permission"("key");

-- CreateIndex
CREATE INDEX "role_permission_roleId_idx" ON "role_permission"("roleId");

-- CreateIndex
CREATE INDEX "role_permission_permissionId_idx" ON "role_permission"("permissionId");

-- CreateIndex
CREATE UNIQUE INDEX "role_permission_roleId_permissionId_key" ON "role_permission"("roleId", "permissionId");

-- CreateIndex
CREATE UNIQUE INDEX "session_token_key" ON "session"("token");

-- CreateIndex
CREATE INDEX "session_userId_idx" ON "session"("userId");

-- CreateIndex
CREATE INDEX "account_userId_idx" ON "account"("userId");

-- CreateIndex
CREATE INDEX "verification_identifier_idx" ON "verification"("identifier");

-- CreateIndex
CREATE INDEX "twoFactor_secret_idx" ON "twoFactor"("secret");

-- CreateIndex
CREATE INDEX "twoFactor_userId_idx" ON "twoFactor"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "acronym_code_key" ON "acronym"("code");

-- CreateIndex
CREATE INDEX "acronym_membership_userId_idx" ON "acronym_membership"("userId");

-- CreateIndex
CREATE INDEX "acronym_membership_acronymId_idx" ON "acronym_membership"("acronymId");

-- CreateIndex
CREATE UNIQUE INDEX "acronym_membership_acronymId_userId_key" ON "acronym_membership"("acronymId", "userId");

-- CreateIndex
CREATE INDEX "acronym_team_acronymId_idx" ON "acronym_team"("acronymId");

-- CreateIndex
CREATE UNIQUE INDEX "acronym_team_acronymId_name_key" ON "acronym_team"("acronymId", "name");

-- CreateIndex
CREATE INDEX "acronym_team_member_userId_idx" ON "acronym_team_member"("userId");

-- CreateIndex
CREATE INDEX "acronym_team_member_teamId_idx" ON "acronym_team_member"("teamId");

-- CreateIndex
CREATE UNIQUE INDEX "acronym_team_member_teamId_userId_key" ON "acronym_team_member"("teamId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "global_team_slug_key" ON "global_team"("slug");

-- CreateIndex
CREATE INDEX "global_team_member_userId_idx" ON "global_team_member"("userId");

-- CreateIndex
CREATE INDEX "global_team_member_teamId_idx" ON "global_team_member"("teamId");

-- CreateIndex
CREATE UNIQUE INDEX "global_team_member_teamId_userId_key" ON "global_team_member"("teamId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "external_group_provider_externalId_key" ON "external_group"("provider", "externalId");

-- CreateIndex
CREATE INDEX "external_group_mapping_groupId_idx" ON "external_group_mapping"("groupId");

-- CreateIndex
CREATE INDEX "external_group_mapping_roleId_idx" ON "external_group_mapping"("roleId");

-- CreateIndex
CREATE INDEX "external_group_mapping_acronymId_idx" ON "external_group_mapping"("acronymId");

-- CreateIndex
CREATE UNIQUE INDEX "external_group_mapping_groupId_roleId_acronymId_key" ON "external_group_mapping"("groupId", "roleId", "acronymId");

-- CreateIndex
CREATE UNIQUE INDEX "environment_name_key" ON "environment"("name");

-- CreateIndex
CREATE UNIQUE INDEX "application_ownership_applicationId_key" ON "application_ownership"("applicationId");

-- CreateIndex
CREATE UNIQUE INDEX "application_architecture_applicationId_key" ON "application_architecture"("applicationId");

-- CreateIndex
CREATE UNIQUE INDEX "application_infra_applicationId_key" ON "application_infra"("applicationId");

-- CreateIndex
CREATE UNIQUE INDEX "application_security_applicationId_key" ON "application_security"("applicationId");

-- CreateIndex
CREATE UNIQUE INDEX "application_cicd_applicationId_key" ON "application_cicd"("applicationId");

-- CreateIndex
CREATE UNIQUE INDEX "application_observability_applicationId_key" ON "application_observability"("applicationId");

-- CreateIndex
CREATE UNIQUE INDEX "application_metrics_applicationId_key" ON "application_metrics"("applicationId");

-- AddForeignKey
ALTER TABLE "role_permission" ADD CONSTRAINT "role_permission_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "role"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_permission" ADD CONSTRAINT "role_permission_permissionId_fkey" FOREIGN KEY ("permissionId") REFERENCES "permission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "session" ADD CONSTRAINT "session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "account" ADD CONSTRAINT "account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "twoFactor" ADD CONSTRAINT "twoFactor_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "acronym_membership" ADD CONSTRAINT "acronym_membership_acronymId_fkey" FOREIGN KEY ("acronymId") REFERENCES "acronym"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "acronym_membership" ADD CONSTRAINT "acronym_membership_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "acronym_membership" ADD CONSTRAINT "acronym_membership_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "role"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "acronym_team" ADD CONSTRAINT "acronym_team_acronymId_fkey" FOREIGN KEY ("acronymId") REFERENCES "acronym"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "acronym_team_member" ADD CONSTRAINT "acronym_team_member_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "acronym_team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "acronym_team_member" ADD CONSTRAINT "acronym_team_member_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "acronym_team_member" ADD CONSTRAINT "acronym_team_member_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "role"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "global_team_member" ADD CONSTRAINT "global_team_member_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "global_team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "global_team_member" ADD CONSTRAINT "global_team_member_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "global_team_member" ADD CONSTRAINT "global_team_member_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "role"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "external_group_mapping" ADD CONSTRAINT "external_group_mapping_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "external_group"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "external_group_mapping" ADD CONSTRAINT "external_group_mapping_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "role"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "external_group_mapping" ADD CONSTRAINT "external_group_mapping_acronymId_fkey" FOREIGN KEY ("acronymId") REFERENCES "acronym"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application" ADD CONSTRAINT "application_acronymId_fkey" FOREIGN KEY ("acronymId") REFERENCES "acronym"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_environment" ADD CONSTRAINT "application_environment_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "application"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_environment" ADD CONSTRAINT "application_environment_environmentId_fkey" FOREIGN KEY ("environmentId") REFERENCES "environment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_ownership" ADD CONSTRAINT "application_ownership_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "application"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_ownership" ADD CONSTRAINT "application_ownership_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_architecture" ADD CONSTRAINT "application_architecture_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "application"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "architecture_diagram" ADD CONSTRAINT "architecture_diagram_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "application"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_dependency" ADD CONSTRAINT "application_dependency_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "application"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_infra" ADD CONSTRAINT "application_infra_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "application"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_security" ADD CONSTRAINT "application_security_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "application"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_compliance" ADD CONSTRAINT "application_compliance_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "application"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api" ADD CONSTRAINT "api_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "application"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_integration" ADD CONSTRAINT "event_integration_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "application"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_cicd" ADD CONSTRAINT "application_cicd_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "application"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_observability" ADD CONSTRAINT "application_observability_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "application"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "incident" ADD CONSTRAINT "incident_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "application"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_docs" ADD CONSTRAINT "application_docs_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "application"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_metrics" ADD CONSTRAINT "application_metrics_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "application"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sustainability_team_member" ADD CONSTRAINT "sustainability_team_member_acronymId_fkey" FOREIGN KEY ("acronymId") REFERENCES "acronym"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_team_member" ADD CONSTRAINT "project_team_member_acronymId_fkey" FOREIGN KEY ("acronymId") REFERENCES "acronym"("id") ON DELETE CASCADE ON UPDATE CASCADE;
