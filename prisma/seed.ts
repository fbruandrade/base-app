import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const connectionString = process.env.DATABASE_URL;

const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({
  adapter,
});

type SeedRole = {
  key: string;
  name: string;
  description?: string;
  isSystem?: boolean;
};

type SeedPermission = {
  key: string;
  name: string;
  description?: string;
};

const SYSTEM_ROLES: SeedRole[] = [
  { key: "developer", name: "Desenvolvedor", isSystem: true },
  { key: "tech_lead", name: "Tech Lead", isSystem: true },
  { key: "manager", name: "Gerente", isSystem: true },
  { key: "superintendent_normal", name: "Superintendente (Normal)", isSystem: true },
  { key: "superintendent_general", name: "Superintendente (Geral)", isSystem: true },
  { key: "superintendent_executive", name: "Superintendente (Executivo)", isSystem: true },
  { key: "governance", name: "Governan\u00e7a", isSystem: true },
  { key: "platform_admin", name: "Administrador de Plataforma", isSystem: true },
];

const PERMISSIONS: SeedPermission[] = [
  {
    key: "acronym.team.manage",
    name: "Gerenciar times de sigla",
    description: "Criar times e gerenciar membros dentro de uma sigla.",
  },
  {
    key: "acronym.edit",
    name: "Editar sigla",
    description: "Editar dados de uma sigla.",
  },
  {
    key: "admin.roles.manage",
    name: "Gerenciar pap\u00e9is (roles)",
    description: "Criar/editar pap\u00e9is globais e associar permiss\u00f5es.",
  },
  {
    key: "admin.group_mapping.manage",
    name: "Gerenciar mapeamento de grupos",
    description: "Cadastrar grupos externos (SSO) e mapear para pap\u00e9is (globais e por sigla).",
  },
];

async function seedRoles() {
  for (const role of SYSTEM_ROLES) {
    await prisma.role.upsert({
      where: { key: role.key },
      create: {
        key: role.key,
        name: role.name,
        description: role.description,
        isSystem: role.isSystem ?? false,
      },
      update: {
        name: role.name,
        description: role.description,
        isSystem: role.isSystem ?? false,
      },
    });
  }
}

async function seedPermissions() {
  for (const permission of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { key: permission.key },
      create: {
        key: permission.key,
        name: permission.name,
        description: permission.description,
      },
      update: {
        name: permission.name,
        description: permission.description,
      },
    });
  }
}

async function seedRolePermissions() {
  const roles = await prisma.role.findMany({
    where: { key: { in: SYSTEM_ROLES.map(r => r.key) } },
    select: { id: true, key: true },
  });

  const permissions = await prisma.permission.findMany({
    where: { key: { in: PERMISSIONS.map(p => p.key) } },
    select: { id: true, key: true },
  });

  const byRoleKey = new Map(roles.map(r => [r.key, r] as const));
  const byPermKey = new Map(permissions.map(p => [p.key, p] as const));

  // MVP defaults:
  // - platform_admin: tudo de admin
  // - governance: gerencia times e mapeamento de grupos
  // - demais: sem permisses globais por padro (o escopo principal  por sigla)
  const defaultGrants: Array<{ roleKey: string; permissionKeys: string[] }> = [
    {
      roleKey: "platform_admin",
      permissionKeys: ["admin.roles.manage", "admin.group_mapping.manage"],
    },
    {
      roleKey: "governance",
      permissionKeys: ["acronym.team.manage", "admin.group_mapping.manage"],
    },
  ];

  for (const grant of defaultGrants) {
    const role = byRoleKey.get(grant.roleKey);
    if (!role) continue;

    for (const permKey of grant.permissionKeys) {
      const perm = byPermKey.get(permKey);
      if (!perm) continue;

      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: role.id,
            permissionId: perm.id,
          },
        },
        create: {
          roleId: role.id,
          permissionId: perm.id,
        },
        update: {},
      });
    }
  }
}

async function seedGlobalGovernanceTeam() {
  await prisma.globalTeam.upsert({
    where: { slug: "governance" },
    create: { slug: "governance", name: "Governan\u00e7a" },
    update: { name: "Governan\u00e7a" },
  });
}

async function main() {
  await seedRoles();
  await seedPermissions();
  await seedRolePermissions();
  await seedGlobalGovernanceTeam();
}

main()
  .then(async () => {
    await prisma.$disconnect();
    await pool.end();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    await pool.end();
    process.exit(1);
  });
