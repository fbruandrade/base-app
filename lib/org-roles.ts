import { createAccessControl } from "better-auth/plugins";

export const ORG_AC = createAccessControl({
  acronym: ["read", "edit", "team.manage", "members.manage", "projects.create"],
  project: ["read", "create", "update", "delete", "members.manage"],
  application: ["read", "create", "update", "delete"],
  api: ["read", "create", "update", "delete", "publish", "deprecate"],
  gateway: ["read", "manage"],
} as const);

type OrgStatements = typeof ORG_AC.statements;

const FULL_ACCESS = {
  acronym: ["read", "edit", "team.manage", "members.manage", "projects.create"],
  project: ["read", "create", "update", "delete", "members.manage"],
  application: ["read", "create", "update", "delete"],
  api: ["read", "create", "update", "delete", "publish", "deprecate"],
  gateway: ["read", "manage"],
} as any;

const MANAGER_ACCESS = {
  acronym: ["read", "edit", "team.manage", "members.manage", "projects.create"],
  project: ["read", "create", "update", "delete", "members.manage"],
  application: ["read", "create", "update", "delete"],
  api: ["read", "create", "update", "delete", "publish", "deprecate"],
  gateway: ["read", "manage"],
} as any;

const TECHLEAD_ACCESS = {
  acronym: ["read", "edit", "team.manage", "members.manage", "projects.create"],
  project: ["read", "create", "update", "delete", "members.manage"],
  application: ["read", "create", "update", "delete"],
  api: ["read", "create", "update", "delete", "publish", "deprecate"],
  gateway: ["read", "manage"],
} as any;

const DEVELOPER_ACCESS = {
  acronym: ["read", "edit", "team.manage", "members.manage", "projects.create"],
  project: ["read", "create", "update", "delete", "members.manage"],
  application: ["read", "create", "update", "delete"],
  api: ["read", "create", "update", "delete", "publish", "deprecate"],
  gateway: ["read", "manage"],
} as any;

const QA_ACCESS = {
  acronym: ["read", "edit", "team.manage", "members.manage", "projects.create"],
  project: ["read", "create", "update", "delete", "members.manage"],
  application: ["read", "create", "update", "delete"],
  api: ["read", "create", "update", "delete", "publish", "deprecate"],
  gateway: ["read", "manage"],
} as any;

const CONTRACTOR_ACCESS = {
  acronym: ["read", "edit", "team.manage", "members.manage", "projects.create"],
  project: ["read", "create", "update", "delete", "members.manage"],
  application: ["read", "create", "update", "delete"],
  api: ["read", "create", "update", "delete", "publish", "deprecate"],
  gateway: ["read", "manage"],
} as any;

export const ORG_ROLES = {
  superintendent_executive: ORG_AC.newRole(FULL_ACCESS),
  superintendent_general: ORG_AC.newRole(FULL_ACCESS),
  superintendent_normal: ORG_AC.newRole(FULL_ACCESS),
  manager: ORG_AC.newRole(MANAGER_ACCESS),
  tech_lead: ORG_AC.newRole(TECHLEAD_ACCESS),
  developer: ORG_AC.newRole(DEVELOPER_ACCESS),
  qa: ORG_AC.newRole(QA_ACCESS),
  contractor: ORG_AC.newRole(CONTRACTOR_ACCESS),
} as const;

export type OrgRoleKey = keyof typeof ORG_ROLES;

export const ORG_ROLE_LABELS: Record<OrgRoleKey, string> = {
  superintendent_executive: "Superintendente Executivo",
  superintendent_general: "Superintendente Geral",
  superintendent_normal: "Superintendente",
  manager: "Gerente",
  tech_lead: "Tech Lead",
  developer: "Desenvolvedor",
  qa: "QA",
  contractor: "Terceiro",
};

const ORG_ROLE_ORDER: OrgRoleKey[] = [
  "superintendent_executive",
  "superintendent_general",
  "superintendent_normal",
  "manager",
  "tech_lead",
  "developer",
  "qa",
  "contractor",
];

export const DEFAULT_ORG_ROLE_KEY: OrgRoleKey = "developer";

export type OrgRoleOption = { key: OrgRoleKey; label: string };

export const ORG_ROLE_OPTIONS: OrgRoleOption[] = ORG_ROLE_ORDER.map((key) => ({
  key,
  label: ORG_ROLE_LABELS[key],
}));

function statementsToPermissionKeys(statements: any): string[] {
  const keys: string[] = [];
  for (const [resource, actions] of Object.entries(statements)) {
    if (Array.isArray(actions)) {
      for (const action of actions) {
        keys.push(`${resource}.${action}`);
      }
    }
  }
  return keys;
}

export const ALL_ORG_PERMISSION_KEYS = statementsToPermissionKeys(ORG_AC.statements);

export function getOrgRolePermissionKeys(roleKey?: string | null): string[] {
  if (!roleKey) return [];
  const role = ORG_ROLES[roleKey as OrgRoleKey];
  if (!role) return [];
  return statementsToPermissionKeys(role.statements);
}

export function getOrgRoleLabel(roleKey?: string | null): string {
  if (!roleKey) return "Sem associacao";
  return ORG_ROLE_LABELS[roleKey as OrgRoleKey] ?? roleKey;
}
