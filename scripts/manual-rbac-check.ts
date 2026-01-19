import "dotenv/config";

import { prisma } from "@/lib/prisma";

async function main() {
  const now = new Date();

  const roles = await prisma.role.findMany({
    select: { key: true },
    orderBy: { key: "asc" },
  });

  const permissions = await prisma.permission.findMany({
    select: { key: true },
    orderBy: { key: "asc" },
  });

  const governanceTeam = await prisma.globalTeam.findUnique({
    where: { slug: "governance" },
    select: { slug: true },
  });

  console.log("roles:", roles.map(r => r.key));
  console.log("permissions:", permissions.map(p => p.key));
  console.log("globalTeam.governance:", !!governanceTeam);

  const developerRole = await prisma.role.findUnique({
    where: { key: "developer" },
    select: { id: true },
  });
  if (!developerRole) throw new Error("missing role: developer");

  // Dados de exemplo (idempotente via limpeza por chave fixa)
  await prisma.externalGroupMapping.deleteMany({
    where: { group: { provider: "entra_id", externalId: "grp-123" } },
  });
  await prisma.externalGroup.deleteMany({
    where: { provider: "entra_id", externalId: "grp-123" },
  });
  await prisma.acronymMembership.deleteMany({
    where: { userId: "user-1" },
  });
  await prisma.user.deleteMany({
    where: { id: "user-1" },
  });
  await prisma.acronym.deleteMany({
    where: { code: "IDP" },
  });

  const acronym = await prisma.acronym.create({
    data: {
      code: "IDP",
      name: "Internal Developer Portal",
      createdAt: now,
      updatedAt: now,
      inclusionDate: now,
    },
    select: { id: true, code: true },
  });

  const user = await prisma.user.create({
    data: {
      id: "user-1",
      name: "Usuário Teste",
      email: "user1@example.com",
      emailVerified: true,
      createdAt: now,
      updatedAt: now,
    },
    select: { id: true },
  });

  await prisma.acronymMembership.create({
    data: {
      acronymId: acronym.id,
      userId: user.id,
      roleId: developerRole.id,
    },
  });

  const team = await prisma.acronymTeam.create({
    data: {
      acronymId: acronym.id,
      name: "Time de Delivery",
      type: "delivery",
    },
    select: { id: true, name: true },
  });

  await prisma.acronymTeamMember.create({
    data: {
      teamId: team.id,
      userId: user.id,
      roleId: developerRole.id,
    },
  });

  const group = await prisma.externalGroup.create({
    data: {
      provider: "entra_id",
      externalId: "grp-123",
      name: "IDP-ADMINS",
    },
    select: { id: true },
  });

  // global mapping (acronymId = null)
  await prisma.externalGroupMapping.create({
    data: {
      groupId: group.id,
      roleId: developerRole.id,
    },
  });

  // per-acronym mapping
  await prisma.externalGroupMapping.create({
    data: {
      groupId: group.id,
      roleId: developerRole.id,
      acronymId: acronym.id,
    },
  });

  const mappings = await prisma.externalGroupMapping.findMany({
    where: {
      groupId: group.id,
      roleId: developerRole.id,
    },
    select: { acronymId: true },
    orderBy: { createdAt: "asc" },
  });

  console.log("created acronym:", acronym.code);
  console.log("created user:", user.id);
  console.log("created team:", team.name);
  console.log(
    "group mappings (null=global, non-null=per-sigla):",
    mappings.map(m => m.acronymId),
  );
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
