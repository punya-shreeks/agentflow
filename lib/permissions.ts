// Centralized RBAC checks
export type Role = "member" | "editor" | "admin"
export type PermissionId = string

const DEFAULT_MATRIX: Record<PermissionId, Record<Role, boolean>> = {
  "manage-workspace": { member: false, editor: false, admin: true },
  "create-agents": { member: true, editor: true, admin: true },
}

export function can(role: Role, perm: PermissionId): boolean {
  const row = DEFAULT_MATRIX[perm]
  if (!row) return role === "admin"
  return !!row[role]
}