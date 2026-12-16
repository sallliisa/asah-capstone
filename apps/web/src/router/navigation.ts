import type { RouteLocationNormalizedLoaded, RouteLocationRaw, Router } from 'vue-router'
import { createResourceRouteAccess, type AccessAdapter } from '@southneuhof/loom'
import { visibleNavigation } from '@/manifest'
import { permission as operationPermission } from '@/framework/api/permissions'
import { identity } from '@/framework/identity'
import { issueReportRoutes, routeAccess } from '@/framework/routeAccess'
import { permissions } from '@/stores/permissions'

const evaluateRoute = createResourceRouteAccess([{ routeAccess }])

function allows(permission: string | null | undefined): boolean {
  if (!permission) return true
  if (permission === operationPermission('POST', '/issue-reports/create') && !identity.value?.roleCodes.includes('occupant')) return false
  return permissions().can(permission)
}

const access: AccessAdapter = {
  allows: ({ permission }) => allows(permission),
}

function canAccessRoute(resolved: Pick<RouteLocationNormalizedLoaded, 'name' | 'meta'>): boolean {
  const resourceAllowed = typeof resolved.name === 'string' ? evaluateRoute(resolved.name, access) : undefined
  if (resourceAllowed !== undefined) return resourceAllowed
  return allows(resolved.meta.permission)
}

export function getFirstAccessibleRouteName(): string | null {
  if (identity.value?.roleCodes.includes('occupant') && !identity.value.roleCodes.includes('administrator') && allows(issueReportRoutes.list.permission)) {
    return issueReportRoutes.list.route.name
  }
  for (const module of visibleNavigation(allows)) {
    const route = module.routes.find((entry) => !('separator' in entry))
    if (route && !('separator' in route)) return route.name
  }
  return null
}

export function getDefaultAuthenticatedRouteLocation(): RouteLocationRaw | null {
  const routeName = getFirstAccessibleRouteName()
  return routeName ? ({ name: routeName } as never) : null
}

export function resolvePostLoginRoute(router: Router, redirect: string | null): RouteLocationRaw | null {
  if (redirect) {
    const resolved = router.resolve(redirect)
    if (resolved.matched.length && resolved.name !== 'auth-login' && resolved.name !== 'not-found' && resolved.name !== 'access-denied' && resolved.path !== '/' && canAccessRoute(resolved)) {
      return redirect
    }
  }

  return getDefaultAuthenticatedRouteLocation()
}
