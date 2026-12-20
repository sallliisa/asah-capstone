import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { defineRoute } from '@southneuhof/sprindle'

export const GET = defineRoute({
  action: async ({ c }): Promise<Response> => {
    const asset = c.req.param('asset')
    if (asset !== 'swagger-ui-bundle.js' && asset !== 'swagger-ui.css') return c.notFound()
    const path = import.meta.url.endsWith('.mjs')
      ? new URL(asset, import.meta.url)
      : createRequire(import.meta.url).resolve(`swagger-ui-dist/${asset}`)
    const type = asset === 'swagger-ui.css' ? 'text/css' : 'text/javascript'
    return c.body(await readFile(path, 'utf8'), 200, { 'Content-Type': `${type}; charset=utf-8` })
  },
})
