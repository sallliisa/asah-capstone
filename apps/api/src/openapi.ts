import { compileOpenApi } from '@southneuhof/sprindle'
import type { FileRouteManifest } from '@southneuhof/sprindle/hono'

export function compileApiContract(manifest: FileRouteManifest) {
  return compileOpenApi(manifest, { title: 'De Mansion Desk API', version: '0.0.0' })
}
