import { createRequire } from 'node:module'
import { copyFile, rm } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const root = fileURLToPath(new URL('../', import.meta.url))
await rm(new URL('../dist', import.meta.url), { recursive: true, force: true })

await build({
  absWorkingDir: root,
  entryPoints: { application: 'src/app.ts', server: 'src/server.ts' },
  outdir: 'dist',
  bundle: true,
  splitting: true,
  format: 'esm',
  platform: 'node',
  target: 'node24',
  external: ['pg-native', 'cloudflare:sockets', 'node:*'],
  banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" },
  minify: true,
  treeShaking: true,
  sourcemap: process.env.SOURCEMAP === '1',
  chunkNames: 'chunks/[name]-[hash]',
  outExtension: { '.js': '.mjs' },
})

const require = createRequire(import.meta.url)
for (const asset of ['swagger-ui.css', 'swagger-ui-bundle.js']) {
  await copyFile(require.resolve(`swagger-ui-dist/${asset}`), new URL(`../dist/chunks/${asset}`, import.meta.url))
}
