import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import { ALL_ORG_PERMISSION_KEYS } from "../lib/org-roles";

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

const ORG_RESOURCE_LABELS: Record<string, string> = {
  acronym: "Sigla",
  project: "Projeto",
  application: "Aplicação",
  api: "API",
  gateway: "Gateway",
};

const ORG_ACTION_LABELS: Record<string, string> = {
  read: "Ler",
  edit: "Editar",
  create: "Criar",
  update: "Atualizar",
  delete: "Excluir",
  publish: "Publicar",
  deprecate: "Deprecar",
  manage: "Gerenciar",
  "team.manage": "Gerenciar times",
  "members.manage": "Gerenciar membros",
  "projects.create": "Criar projetos",
};

const ORG_PERMISSION_OVERRIDES: Record<string, Partial<SeedPermission>> = {
  "acronym.team.manage": {
    name: "Sigla: Gerenciar times",
    description: "Criar times e gerenciar membros dentro de uma sigla.",
  },
  "acronym.edit": {
    name: "Sigla: Editar",
    description: "Editar dados de uma sigla.",
  },
};

function getOrgPermissionName(key: string): string {
  const [resource, ...rest] = key.split(".");
  const actionKey = rest.join(".");
  const resourceLabel = ORG_RESOURCE_LABELS[resource] || resource;
  const actionLabel = ORG_ACTION_LABELS[actionKey] || actionKey;
  return `${resourceLabel}: ${actionLabel}`;
}

function mergePermissions(items: SeedPermission[]): SeedPermission[] {
  const byKey = new Map<string, SeedPermission>();
  for (const perm of items) {
    const prev = byKey.get(perm.key);
    if (!prev) {
      byKey.set(perm.key, perm);
      continue;
    }
    byKey.set(perm.key, {
      key: perm.key,
      name: perm.name || prev.name,
      description: perm.description ?? prev.description,
    });
  }
  return Array.from(byKey.values());
}

const SYSTEM_ROLES: SeedRole[] = [
  { key: "admin", name: "Administrador", isSystem: true },
  { key: "capacity_team", name: "Time de Capacidade", isSystem: true },
  { key: "infrastructure", name: "Infraestrutura", isSystem: true },
  { key: "cloud", name: "Cloud", isSystem: true },
  { key: "standard_user", name: "Usu\u00e1rio padr\u00e3o", isSystem: true },
  { key: "developer", name: "Desenvolvedor", isSystem: true },
  { key: "tech_lead", name: "Tech Lead", isSystem: true },
  { key: "manager", name: "Gerente", isSystem: true },
  { key: "qa", name: "QA", isSystem: true },
  { key: "contractor", name: "Terceiro", isSystem: true },
  { key: "superintendent_normal", name: "Superintendente (Normal)", isSystem: true },
  { key: "superintendent_general", name: "Superintendente (Geral)", isSystem: true },
  { key: "superintendent_executive", name: "Superintendente (Executivo)", isSystem: true },
  { key: "auditor", name: "Auditor", isSystem: true },
  { key: "governance", name: "Governan\u00e7a", isSystem: true },
];

const ADMIN_PERMISSIONS: SeedPermission[] = [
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

const ORG_PERMISSIONS: SeedPermission[] = ALL_ORG_PERMISSION_KEYS.map((key) => {
  const override = ORG_PERMISSION_OVERRIDES[key];
  return {
    key,
    name: override?.name ?? getOrgPermissionName(key),
    description: override?.description,
  };
});

const PERMISSIONS: SeedPermission[] = mergePermissions([
  ...ADMIN_PERMISSIONS,
  ...ORG_PERMISSIONS,
]);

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
  // - admin: tudo de admin
  // - governance: gerencia times e mapeamento de grupos
  // - demais: sem permisses globais por padro (o escopo principal  por sigla)
  const defaultGrants: Array<{ roleKey: string; permissionKeys: string[] }> = [
    {
      roleKey: "admin",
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
