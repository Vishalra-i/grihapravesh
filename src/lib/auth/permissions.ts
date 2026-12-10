export const ROLES = ["super_admin", "manager", "sales_executive", "content_manager"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: "Super Admin",
  manager: "Manager",
  sales_executive: "Sales Executive",
  content_manager: "Content Manager",
};

export const PERMISSIONS = [
  "leads:view",
  "leads:update",
  "leads:delete",
  "leads:export",
  "users:manage",
  "logs:view",
  "content:manage",
  "outlets:manage",
] as const;
export type Permission = (typeof PERMISSIONS)[number];

const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  super_admin: PERMISSIONS,
  manager: ["leads:view", "leads:update", "leads:export", "logs:view", "outlets:manage"],
  sales_executive: ["leads:view", "leads:update"],
  content_manager: ["content:manage"],
};

export function can(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}
