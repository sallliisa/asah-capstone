import type { ResourceOperation, ResourceRouteRequirement } from '@southneuhof/loom'
import type { RouteMap } from 'vue-router'
import { permission } from './api/permissions'

const route = <N extends keyof RouteMap>(name: N, permission: string) => ({ route: { name }, permission })

const recordRoute = <N extends keyof RouteMap, P extends RouteMap[N]['paramsRaw']>(name: N, permission: string, params: (id: string) => P) => ({
  route: { name, params },
  permission,
})

export const activityRoutes = {
  list: route('activities', permission('GET', '/activities/list')),
  create: route('activities-create', permission('POST', '/activities/create')),
  detail: recordRoute('activities-detail', permission('GET', '/activities/detail/{id}'), (id) => ({ activityId: id })),
  update: recordRoute('activities-edit', permission('PATCH', '/activities/update/{id}'), (id) => ({ activityId: id })),
} as const

export const activityCategoryRoutes = {
  list: route('activity-categories', permission('GET', '/activity-categories/list')),
  create: route('activity-categories-create', permission('POST', '/activity-categories/create')),
  detail: recordRoute('activity-categories-detail', permission('GET', '/activity-categories/detail/{id}'), (id) => ({ categoryId: id })),
  update: recordRoute('activity-categories-edit', permission('PATCH', '/activity-categories/update/{id}'), (id) => ({ categoryId: id })),
} as const

export const recurringPlanRoutes = {
  list: route('recurring-plans', permission('GET', '/recurring-plans/list')),
  create: route('recurring-plans-create', permission('POST', '/recurring-plans/create')),
  detail: recordRoute('recurring-plans-detail', permission('GET', '/recurring-plans/detail/{id}'), (id) => ({ planId: id })),
  update: recordRoute('recurring-plans-edit', permission('PATCH', '/recurring-plans/update/{id}'), (id) => ({ planId: id })),
} as const

export const roomRoutes = {
  list: route('rooms', permission('GET', '/rooms/list')),
  create: route('rooms-create', permission('POST', '/rooms/create')),
  detail: recordRoute('rooms-detail', permission('GET', '/rooms/detail/{id}'), (id) => ({ roomId: id })),
  update: recordRoute('rooms-edit', permission('PATCH', '/rooms/update/{id}'), (id) => ({ roomId: id })),
} as const

export const roomTypeRoutes = {
  list: route('room-types', permission('GET', '/room-types/list')),
  create: route('room-types-create', permission('POST', '/room-types/create')),
  detail: recordRoute('room-types-detail', permission('GET', '/room-types/detail/{id}'), (id) => ({ roomTypeId: id })),
  update: recordRoute('room-types-edit', permission('PATCH', '/room-types/update/{id}'), (id) => ({ roomTypeId: id })),
} as const

export const issueReportRoutes = {
  list: route('issue-reports', permission('GET', '/issue-reports/list')),
  create: route('issue-reports-create', permission('POST', '/issue-reports/create')),
  detail: recordRoute('issue-reports-detail', permission('GET', '/issue-reports/detail/{id}'), (id) => ({ reportId: id })),
  update: recordRoute('issue-reports-edit', permission('PATCH', '/issue-reports/update/{id}'), (id) => ({ reportId: id })),
} as const

export const notificationRoutes = { list: route('notifications', permission('GET', '/notifications/list')) } as const

export const userRoutes = {
  list: route('settings-users', permission('GET', '/users/list')),
  create: route('settings-users-create', permission('POST', '/users/create')),
  detail: recordRoute('settings-users-detail', permission('GET', '/users/detail/{id}'), (id) => ({ userId: id })),
  update: recordRoute('settings-users-edit', permission('PATCH', '/users/update/{id}'), (id) => ({ userId: id })),
} as const

export const roleRoutes = {
  list: route('settings-roles', permission('GET', '/roles/list')),
  create: route('settings-roles-create', permission('POST', '/roles/create')),
  detail: recordRoute('settings-roles-detail', permission('GET', '/roles/detail/{id}'), (id) => ({ roleId: id })),
  update: recordRoute('settings-roles-edit', permission('PATCH', '/roles/update/{id}'), (id) => ({ roleId: id })),
} as const

export const permissionRoutes = {
  list: route('settings-permissions', permission('GET', '/permissions/list')),
  detail: recordRoute('settings-permissions-detail', permission('GET', '/permissions/detail/{id}'), (id) => ({ permissionId: id })),
} as const

export const listRolePermissions = permission('GET', '/roles/{roleId}/permissions')
export const listRoleAssignments = permission('GET', '/users/{userId}/role-assignments')

type RoutePolicies = Partial<Record<ResourceOperation, { route: { name: string }; permission: string }>>
const resources: Record<string, RoutePolicies> = {
  activities: activityRoutes,
  'activity-categories': activityCategoryRoutes,
  'recurring-plans': recurringPlanRoutes,
  rooms: roomRoutes,
  'room-types': roomTypeRoutes,
  'issue-reports': issueReportRoutes,
  notifications: notificationRoutes,
  users: userRoutes,
  roles: roleRoutes,
  permissions: permissionRoutes,
}
export const routeAccess: ResourceRouteRequirement[] = Object.entries(resources).flatMap(([resourceKey, operations]) =>
  Object.entries(operations).map(([operation, { route, permission }]) => ({ name: route.name, resourceKey, operation, permissions: [permission] }))
)
