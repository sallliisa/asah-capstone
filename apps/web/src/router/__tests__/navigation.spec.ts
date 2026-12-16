import { clearIdentity, identity } from '@/framework/identity'
import { permissions } from '@/stores/permissions'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { getDefaultAuthenticatedRouteLocation, resolvePostLoginRoute } from '../navigation'

function setRoles(roleCodes: string[], granted: string[]) {
  identity.value = {
    userId: 'user-1',
    user: { id: 'user-1', name: 'User', email: 'user@example.com', statusCode: 'active' },
    roleCodes,
    permissions: granted,
  }
  permissions().build(granted)
}

function createTestRouter() {
  const Page = { render: () => null }
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/dashboard', name: 'dashboard', meta: { permission: 'view-rooms' }, component: Page },
      { path: '/issue-reports', name: 'issue-reports', component: Page },
      { path: '/issue-reports/create', name: 'issue-reports-create', component: Page },
      { path: '/settings/users', name: 'settings-users', component: Page },
      { path: '/access-denied', name: 'access-denied', component: Page },
      { path: '/auth/login', name: 'auth-login', component: Page },
      { path: '/', component: Page },
      { path: '/:pathMatch(.*)*', name: 'not-found', component: Page },
    ],
  })
}

beforeEach(() => {
  setActivePinia(createPinia())
  clearIdentity()
})

afterEach(() => clearIdentity())

describe('post-login navigation', () => {
  it('keeps accounts without a page grant out of protected routes', () => {
    expect(getDefaultAuthenticatedRouteLocation()).toBeNull()
  })

  it('restores accessible destinations and falls back for login, root, or inaccessible routes', () => {
    setRoles(['administrator'], ['view-rooms', 'list-users'])
    const router = createTestRouter()
    expect(resolvePostLoginRoute(router, '/settings/users')).toBe('/settings/users')
    expect(resolvePostLoginRoute(router, '/auth/login')).toEqual({ name: 'dashboard' })
    expect(resolvePostLoginRoute(router, '/')).toEqual({ name: 'dashboard' })
    expect(resolvePostLoginRoute(router, '/issue-reports/create')).toEqual({ name: 'dashboard' })
  })

  it('sends occupants to issue reports and ignores stale redirects they cannot open', () => {
    setRoles(['occupant'], ['view-issue-reports', 'create-issue-reports'])
    const router = createTestRouter()
    expect(getDefaultAuthenticatedRouteLocation()).toEqual({ name: 'issue-reports' })
    expect(resolvePostLoginRoute(router, null)).toEqual({ name: 'issue-reports' })
    expect(resolvePostLoginRoute(router, '/dashboard')).toEqual({ name: 'issue-reports' })
    expect(resolvePostLoginRoute(router, '/settings/users')).toEqual({ name: 'issue-reports' })
    expect(resolvePostLoginRoute(router, '/access-denied')).toEqual({ name: 'issue-reports' })
    expect(resolvePostLoginRoute(router, '/missing')).toEqual({ name: 'issue-reports' })
    expect(resolvePostLoginRoute(router, '/issue-reports/create')).toBe('/issue-reports/create')

    setRoles(['occupant'], ['view-rooms', 'view-issue-reports', 'create-issue-reports'])
    expect(getDefaultAuthenticatedRouteLocation()).toEqual({ name: 'issue-reports' })
  })
})
