import { compileOpenApi } from '@southneuhof/sprindle'
import type { FileRouteManifest } from '@southneuhof/sprindle/hono'

export function compileApiContract(manifest: FileRouteManifest) {
  return compileOpenApi(manifest, { title: 'Kos De Mansion API', version: '0.0.0' })
}
