// Partner roles and what each one may do. The API checks these on every
// request; the dashboard only uses them to hide what a role cannot use.

export const roles = {
  org_admin: 'Organization Admin',
  program_coordinator: 'Program Coordinator',
  response_liaison: 'Response Liaison',
  education_officer: 'Education Officer',
  viewer: 'Viewer',
} as const;

export type Role = keyof typeof roles;

export const permissions = {
  'analytics.view': ['org_admin', 'program_coordinator', 'response_liaison', 'education_officer', 'viewer'],
  'analytics.export': ['org_admin', 'program_coordinator'],
  'threats.view': ['org_admin', 'program_coordinator', 'response_liaison'],
  'reports.view': ['org_admin', 'response_liaison'],
  'reports.update': ['org_admin', 'response_liaison'],
  'campaigns.manage': ['org_admin', 'program_coordinator', 'education_officer'],
  'resources.view': ['org_admin', 'program_coordinator', 'response_liaison', 'education_officer', 'viewer'],
  'org.edit': ['org_admin'],
  'team.view': ['org_admin', 'program_coordinator'],
  'team.manage': ['org_admin'],
  'audit.view': ['org_admin'],
  'settings.manage': ['org_admin'],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof permissions;

export function can(role: Role, permission: Permission): boolean {
  return (permissions[permission] as readonly Role[]).includes(role);
}

export function permissionsFor(role: Role): Permission[] {
  return (Object.keys(permissions) as Permission[]).filter((p) => can(role, p));
}
