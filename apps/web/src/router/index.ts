import { createRouter, createWebHistory } from 'vue-router'
import { handleHotUpdate, routes } from 'vue-router/auto-routes'
import { createAuthGuard } from './guards'
import { legacyViewRedirect, normalizeLegacyHashLocation } from './legacy-urls'

// Legacy hash URLs are rewritten before the router reads the location.
normalizeLegacyHashLocation()

const router = createRouter({
  history: createWebHistory(),
  routes,
})

if (import.meta.hot) handleHotUpdate(router)

router.beforeEach((to) => legacyViewRedirect(to) ?? true)
router.beforeEach(createAuthGuard())

export default router
