export const GLOBAL_ROLE_LABELS = {
  admin: "Administrador",
  governance: "Governan\u00e7a",
  auditor: "Auditor",
  capacity_team: "Time de Capacidade",
  infrastructure: "Infraestrutura",
  cloud: "Cloud",
  standard_user: "Usu\u00e1rio padr\u00e3o",
} as const;

export type GlobalRoleKey = keyof typeof GLOBAL_ROLE_LABELS;

export const GLOBAL_ROLE_ALIASES: Record<GlobalRoleKey, readonly string[]> = {
  admin: ["admin", "platform_admin"],
  governance: ["governance"],
  auditor: ["auditor"],
  capacity_team: ["capacity_team"],
  infrastructure: ["infrastructure"],
  cloud: ["cloud"],
  standard_user: ["standard_user", "user"],
};

export const GLOBAL_ROLE_ORDER: GlobalRoleKey[] = [
  "admin",
  "governance",
  "auditor",
  "capacity_team",
  "infrastructure",
  "cloud",
  "standard_user",
];

export function getGlobalRoleLabel(roleKey?: string | null): string {
  if (!roleKey || roleKey === "user") return GLOBAL_ROLE_LABELS.standard_user;
  return GLOBAL_ROLE_LABELS[roleKey as GlobalRoleKey] ?? roleKey;
}

export function isStandardGlobalRole(roleKey?: string | null): boolean {
  return !roleKey || roleKey === "standard_user" || roleKey === "user";
}
