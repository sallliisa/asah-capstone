const FONT = "'Inter', sans-serif"

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function attrs(map) {
  return Object.entries(map)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${k}="${esc(v)}"`)
    .join(' ')
}

export function g(id, content, extra = {}) {
  const a = attrs({ id, ...extra })
  return `<g${a ? ' ' + a : ''}>${content}</g>`
}

export function rect(x, y, w, h, s = {}) {
  return `<rect ${attrs({
    x,
    y,
    width: w,
    height: h,
    fill: s.fill ?? 'none',
    stroke: s.stroke,
    'stroke-width': s.sw ?? (s.stroke ? 1 : undefined),
    opacity: s.opacity,
  })} />`
}

export function line(x1, y1, x2, y2, s = {}) {
  return `<line ${attrs({
    x1,
    y1,
    x2,
    y2,
    stroke: s.stroke ?? '#999999',
    'stroke-width': s.sw ?? 1,
  })} />`
}

export function circle(cx, cy, r, s = {}) {
  return `<circle ${attrs({
    cx,
    cy,
    r,
    fill: s.fill ?? '#D9D9D9',
    stroke: s.stroke,
    'stroke-width': s.sw ?? (s.stroke ? 1 : undefined),
  })} />`
}

export function text(x, y, content, s = {}) {
  return `<text ${attrs({
    x,
    y,
    fill: s.fill ?? '#111111',
    'font-family': FONT,
    'font-size': s.size ?? 13,
    'font-weight': s.weight ?? 400,
    'text-anchor': s.anchor,
    'text-decoration': s.decoration,
  })}>${esc(content)}</text>`
}

export function lines(x, y, arr, s = {}) {
  const lh = s.lh ?? Math.round((s.size ?? 13) * 1.45)
  return arr.map((t, i) => text(x, y + i * lh, t, s)).join('')
}

export function box(x, y, w, h, fill = '#FFFFFF', stroke = '#777777') {
  return rect(x, y, w, h, { fill, stroke, sw: 1 })
}

export function btn(x, y, w, h, label, fill = '#D9D9D9') {
  return g(
    '',
    rect(x, y, w, h, { fill, stroke: '#666666', sw: 1 }) +
      text(x + w / 2, y + h / 2 + 4.5, label, { size: 12, fill: '#111111', anchor: 'middle' })
  )
}

export function field(x, y, w, h, value = '') {
  return g(
    '',
    rect(x, y, w, h, { fill: '#FFFFFF', stroke: '#777777', sw: 1 }) +
      (value ? text(x + 8, y + h / 2 + 4.5, value, { size: 12, fill: '#555555' }) : '')
  )
}

export function grayFrame(x, y, w, h) {
  return rect(x, y, w, h, { fill: '#D9D9D9' })
}

export function embeddedImg(x, y, w, h, dataUri) {
  return `<image ${attrs({
    x,
    y,
    width: w,
    height: h,
    href: dataUri,
    preserveAspectRatio: 'none',
  })} />`
}

export function svgDoc(width, height, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`
}

export function frame({ name, width = 1120, height = 780, content }) {
  let out = rect(0, 0, width, height, { fill: '#FFFFFF' })
  out += g(name, content)
  return { width, height, svg: svgDoc(width, height, out) }
}
