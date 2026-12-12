import { createApp, routeManifest } from './dist/application.mjs'

const apiManifest = routeManifest.map((route) => ({
  ...route,
  httpPath: route.httpPath === '/api' || route.httpPath.startsWith('/api/') ? route.httpPath : `/api${route.httpPath}`,
}))

export default createApp(apiManifest)
