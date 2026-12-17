import { createRequire } from 'node:module'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'

const require = createRequire(import.meta.url)
const { chromium } = require('/home/muslik/projects/asah-capstone/node_modules/.pnpm/node_modules/playwright')

const REPO_ROOT = '/home/muslik/projects/asah-capstone'
const SLIDES_HTML = '/docs/capstone/slides/index.html'
const OUTPUT_PDF = path.join(REPO_ROOT, 'docs/capstone/presentasi-capstone.pdf')

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
}

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = decodeURIComponent((req.url || '/').split('?')[0])
      const fullPath = path.resolve(REPO_ROOT, '.' + reqPath)
      if (!fullPath.startsWith(REPO_ROOT) || !fs.existsSync(fullPath)) {
        res.writeHead(404)
        res.end('Not found')
        return
      }
      const ext = path.extname(fullPath)
      res.writeHead(200, { 'content-type': MIME[ext] || 'application/octet-stream' })
      fs.createReadStream(fullPath).pipe(res)
    })
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address()
      resolve({ server, port: addr.port })
    })
  })
}

async function main() {
  const { server, port } = await startStaticServer()
  const browser = await chromium.launch({ headless: true })
  try {
    const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 2 })
    await page.goto(`http://127.0.0.1:${port}${SLIDES_HTML}`, { waitUntil: 'networkidle' })
    await page.evaluate(async () => {
      if (document.fonts) await document.fonts.ready
      await Promise.all(
        Array.from(document.images).map((img) =>
          img.complete ? img.decode().catch(() => {}) : new Promise((r) => { img.onload = r; img.onerror = r })
        )
      )
    })
    await page.pdf({
      path: OUTPUT_PDF,
      width: '1600px',
      height: '900px',
      printBackground: true,
      preferCSSPageSize: true,
      displayHeaderFooter: false,
    })
    const stat = fs.statSync(OUTPUT_PDF)
    console.log(`Built ${OUTPUT_PDF} (${(stat.size / (1024 * 1024)).toFixed(2)} MB)`)
  } finally {
    await browser.close()
    server.close()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
