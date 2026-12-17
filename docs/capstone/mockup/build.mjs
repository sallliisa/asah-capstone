import { createRequire } from 'node:module'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { buildAllFrames } from './frames.mjs'
import { g, rect, svgDoc } from './svg-kit.mjs'

const require = createRequire(import.meta.url)
const { chromium } = require('/home/muslik/projects/asah-capstone/node_modules/.pnpm/node_modules/playwright')

const REPO_ROOT = '/home/muslik/projects/asah-capstone'
const MOCKUP_DIR = path.join(REPO_ROOT, 'docs/capstone/mockup')
const FRAMES_DIR = path.join(MOCKUP_DIR, 'frames')
const OUTPUT_HTML = path.join(MOCKUP_DIR, 'index.html')
const OUTPUT_CHART_PNG = path.join(MOCKUP_DIR, 'chart-placeholder.png')
const OUTPUT_CANVAS_SVG = path.join(MOCKUP_DIR, 'all-frames-figma.svg')
const OUTPUT_PDF = path.join(REPO_ROOT, 'docs/capstone/mockup-lowfi.pdf')

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
}

function stripSvgOuter(svg) {
  return svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')
}

function buildCombinedCanvasSvg(frames) {
  const cols = 4
  const rows = Math.ceil(frames.length / cols)
  const frameW = frames[0].width
  const frameH = frames[0].height
  const gap = 80
  const pad = 80
  const totalW = pad * 2 + cols * frameW + (cols - 1) * gap
  const totalH = pad * 2 + rows * frameH + (rows - 1) * gap

  let body = rect(0, 0, totalW, totalH, { fill: '#E5E5E5' })
  frames.forEach((frame, idx) => {
    const col = idx % cols
    const row = Math.floor(idx / cols)
    const x = pad + col * (frameW + gap)
    const y = pad + row * (frameH + gap)
    body += g(frame.slug, stripSvgOuter(frame.svg), { transform: `translate(${x}, ${y})` })
  })

  return svgDoc(totalW, totalH, body)
}

function buildHtml(frames) {
  const w = frames[0].width
  const h = frames[0].height
  const pages = frames
    .map((f) => `<section class="frame-page" data-frame="${f.slug}">${f.svg}</section>`)
    .join('\n')
  return `<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <title>Mockup Low-Fi</title>
    <style>
      @font-face {
        font-family: 'Inter';
        font-style: normal;
        font-weight: 100 900;
        font-display: block;
        src: url('/docs/capstone/mockup/fonts/inter-latin.woff2') format('woff2');
      }
      @page {
        size: ${w}px ${h}px;
        margin: 0;
      }
      * {
        box-sizing: border-box;
      }
      html,
      body {
        margin: 0;
        padding: 0;
        background: #ffffff;
      }
      .frame-page {
        width: ${w}px;
        height: ${h}px;
        page-break-after: always;
        break-after: page;
        overflow: hidden;
      }
      .frame-page:last-child {
        page-break-after: auto;
        break-after: auto;
      }
      .frame-page svg {
        display: block;
        width: ${w}px;
        height: ${h}px;
      }
    </style>
  </head>
  <body>
    ${pages}
  </body>
</html>
`
}

async function generateStockChartPng(browser) {
  const page = await browser.newPage({ viewport: { width: 560, height: 220 }, deviceScaleFactor: 1 })
  await page.setContent(`<!doctype html>
    <html>
      <body style="margin:0;background:#fff;">
        <canvas id="c" width="560" height="220"></canvas>
        <script>
          (() => {
            const ctx = document.getElementById('c').getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, 560, 220);

            ctx.fillStyle = '#595959';
            ctx.font = 'bold 14px Liberation Sans, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Chart Title', 280, 22);

            const yTop = 40, xLeft = 48, xRight = 536, yBottom = 178;
            ctx.strokeStyle = '#d9d9d9';
            ctx.lineWidth = 1;
            ctx.fillStyle = '#7f7f7f';
            ctx.font = '11px Liberation Sans, sans-serif';
            ctx.textAlign = 'right';
            for (let i = 0; i <= 4; i++) {
              const y = yTop + (i * (yBottom - yTop)) / 4;
              ctx.beginPath();
              ctx.moveTo(xLeft, y);
              ctx.lineTo(xRight, y);
              ctx.stroke();
              ctx.fillText(String((4 - i) * 25), xLeft - 8, y + 4);
            }

            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
            const s1 = [68, 84, 52, 90, 74, 62];
            const s2 = [24, 32, 18, 28, 36, 22];
            const step = (xRight - xLeft) / months.length;
            months.forEach((m, i) => {
              const cx = xLeft + step * i + step / 2;
              const h1 = (s1[i] / 100) * (yBottom - yTop);
              const h2 = (s2[i] / 100) * (yBottom - yTop);
              ctx.fillStyle = '#4472c4';
              ctx.fillRect(cx - 22, yBottom - h1, 20, h1);
              ctx.fillStyle = '#ed7d31';
              ctx.fillRect(cx + 2, yBottom - h2, 20, h2);
              ctx.fillStyle = '#595959';
              ctx.textAlign = 'center';
              ctx.fillText(m, cx, yBottom + 16);
            });

            ctx.fillStyle = '#4472c4';
            ctx.fillRect(200, 202, 10, 10);
            ctx.fillStyle = '#595959';
            ctx.textAlign = 'left';
            ctx.fillText('Series 1', 215, 211);
            ctx.fillStyle = '#ed7d31';
            ctx.fillRect(285, 202, 10, 10);
            ctx.fillStyle = '#595959';
            ctx.fillText('Series 2', 300, 211);
          })();
        </script>
      </body>
    </html>`)
  const buf = await page.locator('#c').screenshot({ type: 'png' })
  await page.close()
  fs.writeFileSync(OUTPUT_CHART_PNG, buf)
  return `data:image/png;base64,${buf.toString('base64')}`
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
  const previewIdx = process.argv.indexOf('--preview')
  const previewDir = previewIdx >= 0 ? process.argv[previewIdx + 1] : null

  fs.rmSync(FRAMES_DIR, { recursive: true, force: true })
  fs.mkdirSync(FRAMES_DIR, { recursive: true })

  const browser = await chromium.launch({ headless: true })
  const { server, port } = await startStaticServer()
  try {
    const chartDataUri = await generateStockChartPng(browser)
    const frames = buildAllFrames(chartDataUri)

    for (const frame of frames) {
      fs.writeFileSync(path.join(FRAMES_DIR, `${frame.slug}.svg`), frame.svg, 'utf8')
    }
    fs.writeFileSync(OUTPUT_CANVAS_SVG, buildCombinedCanvasSvg(frames), 'utf8')
    fs.writeFileSync(OUTPUT_HTML, buildHtml(frames), 'utf8')

    const w = frames[0].width
    const h = frames[0].height
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 })
    await page.goto(`http://127.0.0.1:${port}/docs/capstone/mockup/index.html`, { waitUntil: 'networkidle' })
    await page.evaluate(async () => {
      if (document.fonts) await document.fonts.ready
    })
    await page.pdf({
      path: OUTPUT_PDF,
      width: `${w}px`,
      height: `${h}px`,
      printBackground: true,
      preferCSSPageSize: true,
      displayHeaderFooter: false,
    })

    if (previewDir) {
      fs.rmSync(previewDir, { recursive: true, force: true })
      fs.mkdirSync(previewDir, { recursive: true })
      const sections = await page.locator('.frame-page').all()
      for (let i = 0; i < sections.length; i++) {
        await sections[i].screenshot({ path: path.join(previewDir, `${frames[i].slug}.png`) })
      }
    }

    const stat = fs.statSync(OUTPUT_PDF)
    console.log(`Built ${frames.length} SVG frames, ${OUTPUT_CANVAS_SVG}, and ${OUTPUT_PDF} (${(stat.size / 1024).toFixed(1)} KB)`)
  } finally {
    await browser.close()
    server.close()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
