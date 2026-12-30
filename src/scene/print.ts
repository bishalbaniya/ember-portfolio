import { portfolio } from '../data/portfolio'
export function paper(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d', { willReadFrequently: true })!
}
type Ink = CanvasRenderingContext2D
export function random(seed = 42) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export function grain(c: Ink, strength: number, wear = false) {
  const { width: w, height: h } = c.canvas,
    img = c.getImageData(0, 0, w, h),
    d = img.data,
    r = random()
  for (let i = 0; i < d.length; i += 4) {
    let n = (r() + r() - 1) * strength
    if (wear) {
      const x = (i / 4) % w,
        y = i / 4 / w,
        edge = Math.min(x, w - x, y, h - y)
      if (r() < 0.016 + Math.max(0, 17 - edge) * 0.027) n += r() * 132
      if (r() < 0.01) n -= r() * 80
    }
    for (let j = 0; j < 3; j++) d[i + j] += n
  }
  c.putImageData(img, 0, 0)
  if (wear) {
    for (let i = 0; i < w * h * 0.001; i++) {
      c.fillStyle = r() > 0.24 ? '#ffedbf66' : '#34251c50'
      c.fillRect(r() * w, r() * h, r() ** 4 * 6 + 1, r() * 2 + 1)
    }
  }
  return c.canvas
}
const cream = '#fff0c8',
  red = '#ce3924',
  black = '#211e19'
function star(c: Ink, x: number, y: number, r: number, n = 4) {
  c.beginPath()
  for (let i = 0; i < n * 2; i++) {
    const angle = (Math.PI * i) / n,
      d = i % 2 ? r * (n === 4 ? 0.25 : 0.44) : r
    c.lineTo(x + Math.sin(angle) * d, y - Math.cos(angle) * d)
  }
  c.closePath()
  c.fill()
}
function line(c: Ink, x: number, y: number, u: number, v: number, width = 4) {
  c.strokeStyle = c.fillStyle
  c.lineWidth = width
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(u, v)
  c.stroke()
}
function label(
  c: Ink,
  text: string,
  x: number,
  y: number,
  w: number,
  h: number,
  font: string,
  tracking = 0,
) {
  c.save()
  c.font = font
  c.textAlign = 'center'
  c.letterSpacing = tracking + 'px'
  const m = c.measureText(text)
  c.translate(x, y)
  c.scale(w / m.width, h / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent))
  c.fillText(text, tracking / 2, m.actualBoundingBoxAscent)
  c.restore()
}
function emblem(c: Ink) {
  c.save()
  c.translate(443, 575)
  function disk(r: number, color: string) {
    c.fillStyle = color
    c.beginPath()
    c.arc(0, 0, r, 0, Math.PI * 2)
    c.fill()
  }
  disk(328, black)
  disk(319, cream)
  disk(301, red)
  disk(296, cream)
  c.fillStyle = black
  for (let i = 0; i < 108; i++) {
    c.rotate(Math.PI / 54)
    const l = i % 3 === 0 ? 130 : i % 2 ? 201 : 177
    c.fill(new Path2D('M-3 -288L0 -' + l + 'L3 -288Z'))
  }
  c.rotate(0.27)
  c.fillStyle = black
  c.fill(new Path2D('M-32 113 L33 113 L27 302 L-31 302Z'))
  c.fillStyle = cream
  c.fillRect(-20, 128, 18, 163)
  function paint(path: string, color: string) {
    c.fillStyle = color
    c.fill(new Path2D(path))
  }
  paint(
    'M-10 187 C-143 171 -232 62 -172 -88 Q-170 -31 -139 -20 C-164 -134 -24 -178 -81 -278 Q-1 -251 19 -188 C46 -251 23 -312 -4 -358 C141 -285 135 -136 113 -89 Q154 -116 159 -172 C250 -23 198 139 40 184 Z',
    black,
  )
  paint(
    'M-19 168 Q-170 112 -165 -21 Q-147 18 -100 28 C-145 -95 -24 -125 -40 -220 Q12 -167 -9 -98 Q97 -178 40 -300 Q159 -180 74 -31 Q132 -45 165 -110 Q208 86 24 174Z',
    red,
  )
  paint(
    'M-9 164 Q-113 122 -117 43 Q-99 71 -61 71 Q-94 2 -37 -50 Q-46 2 -20 7 Q39 -31 53 -120 Q93 -33 45 41 Q92 38 125 -25 Q119 116 16 164Z',
    cream,
  )
  paint('M-29 161 C-99 127 -30 70 5 32 C26 83 85 130 24 161Z', black)
  paint('M-31 136 Q-43 110 2 70 Q-21 105 -15 128Z', cream)
  c.restore()
  c.fillStyle = cream
  for (const [x, y, r] of [
    [181, 245, 45],
    [252, 192, 19],
    [704, 248, 31],
    [735, 810, 28],
    [185, 872, 39],
    [245, 915, 18],
  ])
    star(c, x, y, r)
}
export function artwork() {
  const c = paper(1980, 1200)
  c.fillStyle = cream
  c.fillRect(0, 0, 1980, 1200)
  c.fillStyle = red
  c.fillRect(21, 20, 1938, 1160)
  for (const [d, t] of [
    [51, 7],
    [69, 3],
  ]) {
    c.strokeStyle = cream
    c.lineWidth = t
    c.strokeRect(d, d, 1980 - 2 * d, 1200 - 2 * d)
  }
  c.fillStyle = cream
  for (const x of [69, 1911])
    for (const y of [69, 1131]) {
      star(c, x, y, 32)
    }
  emblem(c)
  c.fillStyle = cream
  const name = portfolio.name.toUpperCase()
  label(c, name, 1323, 182, 650, 83, '700 110px "Barlow Condensed"', 18)
  for (const x of [916, 1730]) {
    star(c, x, 223, 30, 5)
    line(c, x - 78, 223, x - 44, 223, 6)
    line(c, x + 44, 223, x + 78, 223, 6)
  }
  const title = (x: number, y: number) => label(c, 'STRIKE', x, y, 1010, 455, '400 510px Anton', 6)
  c.fillStyle = black
  for (let n = 32; n >= 0; n -= 2) title(1321 + n * 0.74, 328 + n)
  c.fillStyle = cream
  title(1321, 328)
  c.fillStyle = black
  c.fillRect(976, 862, 696, 128)
  c.fill(new Path2D('M960 885H827L873 946L827 1007H960Z M1688 885H1821L1775 946L1821 1007H1688Z'))
  c.fillStyle = cream
  label(c, portfolio.role.toUpperCase(), 1324, 891, 566, 70, '700 95px "Barlow Condensed"', 17)
  label(c, 'Nº 01', 205, 1031, 141, 39, '700 50px "Barlow Condensed"', 6)
  label(c, '24 MATCHES', 584, 1031, 261, 39, '700 50px "Barlow Condensed"', 5)
  star(c, 367, 1051, 13)
  line(c, 396, 1051, 425, 1051, 4)
  line(c, 790, 1062, 1819, 1062, 4)
  return grain(c, 31, true)
}
export function striker() {
  const c = paper(1980, 370)
  c.fillStyle = '#f5deb6'
  c.fillRect(0, 0, 1980, 370)
  c.fillStyle = red
  c.fillRect(0, 8, 1980, 10)
  c.fillRect(0, 351, 1980, 10)
  c.fillStyle = '#46231e'
  c.fillRect(31, 40, 1918, 289)
  const r = random()
  for (let i = 0; i < 104; i++)
    for (let j = 0; j < 18; j++) {
      const x = 41 + i * 18.38 + (j % 2) * 9,
        y = 49 + j * 15.92
      c.beginPath()
      for (let k = 0; k < 6; k++)
        c.lineTo(x + 9.1 * Math.sin((k * Math.PI) / 3), y + 9.1 * Math.cos((k * Math.PI) / 3))
      c.fillStyle = r() > 0.45 ? '#281a18' : '#36211e'
      c.fill()
      c.strokeStyle = '#b18469'
      c.lineWidth = 1.7
      c.stroke()
    }
  return grain(c, 46, true)
}
export function fibers(wood = false) {
  const c = paper(640, 256),
    r = random()
  c.fillStyle = wood ? '#e9c18a' : '#d4ad7d'
  c.fillRect(0, 0, 640, 256)
  for (let i = 0; i < 1700; i++) {
    const x = r() * 640,
      y = r() * 256
    c.fillStyle = r() > 0.5 ? '#fff6d334' : '#53300e29'
    line(c, x, y, x + r() * (wood ? 350 : 19), y + r() * 4 - 2, r() * 2)
  }
  return grain(c, wood ? 23 : 42)
}
