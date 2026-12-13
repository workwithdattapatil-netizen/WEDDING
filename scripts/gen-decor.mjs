// Generates the fixed decoration SVGs for the arch layout.
// Usage: node scripts/gen-decor.mjs src/assets/decor
import { writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

const out = process.argv[2]
mkdirSync(out, { recursive: true })
const f = (n) => Math.round(n * 100) / 100

// Deterministic pseudo-random so the art is stable between runs
let seed = 7
const rnd = () => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}

const GOLD_DEFS = (id) => `
<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0">
  <stop offset="0" stop-color="#7a5a14"/><stop offset="0.3" stop-color="#d9b25a"/>
  <stop offset="0.5" stop-color="#f6e3a1"/><stop offset="0.72" stop-color="#c79a3a"/>
  <stop offset="1" stop-color="#6f5011"/>
</linearGradient>`

/* ---------- Arch (viewBox 0 0 100 30) ---------- */
const leftCusps = [
  [0, 24], [4, 15.6], [10, 9.6], [18, 6], [27, 4.4], [35, 4.6],
]
const lobe = ([x1, y1], [x2, y2]) => {
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy)
  // Outward normal (away from the opening) for a path travelling up the left side
  const nx = dy / len
  const ny = -dx / len
  const b = len * 0.36
  return `Q${f((x1 + x2) / 2 + nx * b)},${f((y1 + y2) / 2 + ny * b)} ${f(x2)},${f(y2)}`
}
let archD = `M0,30 L0,24 `
for (let i = 0; i < leftCusps.length - 1; i++) archD += lobe(leftCusps[i], leftCusps[i + 1]) + ' '
archD += `C42,4.8 46.5,3.2 50,0 C53.5,3.2 58,4.8 65,4.6 `
const rightCusps = leftCusps.map(([x, y]) => [100 - x, y]).reverse()
for (let i = 0; i < rightCusps.length - 1; i++) {
  const [x1, y1] = rightCusps[i]
  const [x2, y2] = rightCusps[i + 1]
  // Mirror of the left lobe
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy)
  const nx = dy / len
  const ny = -dx / len
  const b = len * 0.36
  archD += `Q${f((x1 + x2) / 2 + nx * b)},${f((y1 + y2) / 2 + ny * b)} ${f(x2)},${f(y2)} `
}
archD += `L100,30`

writeFileSync(
  join(out, 'arch-mask.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 30" preserveAspectRatio="none"><path d="${archD} Z" fill="#000"/></svg>`,
)
writeFileSync(
  join(out, 'arch-line.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 30" preserveAspectRatio="none" overflow="visible">
<path d="${archD}" fill="none" stroke="#c9a24a" stroke-width="2.2" vector-effect="non-scaling-stroke"/>
</svg>`,
)

/* ---------- Corner: flower strands + bell (top-left, viewBox 0 0 170 340) ---------- */
const flower = (x, y, r, kind) => {
  if (kind === 'leaf') {
    const side = rnd() > 0.5 ? 1 : -1
    return `<path d="M${f(x)},${f(y)} q${f(side * r * 1.6)},${f(-r * 0.4)} ${f(side * r * 2.4)},${f(r * 0.9)} q${f(-side * r * 1.4)},${f(r * 0.2)} ${f(-side * r * 2.4)},${f(-r * 0.9)}z" fill="#6f8f45"/>`
  }
  if (kind === 'jasmine') {
    return `<g transform="translate(${f(x)},${f(y)}) rotate(${Math.round(rnd() * 360)})">
<ellipse rx="${f(r * 0.55)}" ry="${f(r)}" fill="#fffaf1" stroke="#e9dcc2" stroke-width="0.4"/>
<ellipse rx="${f(r)}" ry="${f(r * 0.55)}" fill="#fffaf1" stroke="#e9dcc2" stroke-width="0.4"/>
<circle r="${f(r * 0.3)}" fill="#f2d98b"/></g>`
  }
  const petals = [0, 72, 144, 216, 288]
    .map((a) => `<ellipse cx="0" cy="${f(-r * 0.55)}" rx="${f(r * 0.45)}" ry="${f(r * 0.62)}" transform="rotate(${a})" fill="url(#pink)"/>`)
    .join('')
  return `<g transform="translate(${f(x)},${f(y)}) rotate(${Math.round(rnd() * 72)})">${petals}<circle r="${f(r * 0.28)}" fill="#c7476e"/></g>`
}

const strand = (x, length) => {
  let s = `<path d="M${x},0 L${x},${length}" stroke="#7d8f4a" stroke-width="0.8"/>`
  for (let y = 6; y < length; y += 7 + rnd() * 3) {
    const roll = rnd()
    const kind = roll < 0.18 ? 'leaf' : roll < 0.5 ? 'jasmine' : 'pink'
    s += flower(x + (rnd() - 0.5) * 2, y, 3.4 + rnd() * 1.8, kind)
  }
  // Bud tassel at the end
  s += `<path d="M${x},${length} l-3,4 l3,7 l3,-7z" fill="#d9577f"/>`
  return s
}

const strands = [
  [6, 330], [18, 230], [31, 150], [45, 96], [60, 64], [76, 44], [93, 34], [112, 28], [132, 24], [150, 20], [163, 18],
]
  .map(([x, l]) => strand(x, l))
  .join('\n')

// Thick swag along the top edge
let swag = ''
for (let x = 0; x <= 172; x += 5) swag += flower(x, 5 + Math.sin(x / 9) * 2, 4.6, rnd() < 0.4 ? 'jasmine' : 'pink')

const bell = (cx, chain) => {
  let links = ''
  for (let y = 4; y < chain; y += 6) {
    links += `<ellipse cx="${cx}" cy="${y}" rx="${(y / 6) % 2 < 1 ? 2.2 : 1}" ry="3" fill="none" stroke="url(#gold)" stroke-width="1.3"/>`
  }
  return `<g class="bell">
${links}
<g transform="translate(${cx},${chain})">
  <rect x="-3" y="-2" width="6" height="6" rx="2" fill="url(#gold)"/>
  <path d="M0,3 C-11,3 -13,14 -14,26 C-15,33 -19,36 -21,39 L21,39 C19,36 15,33 14,26 C13,14 11,3 0,3Z" fill="url(#gold)" stroke="#6f5011" stroke-width="0.6"/>
  <path d="M-19,35 L19,35" stroke="#8a6a1f" stroke-width="1"/>
  <path d="M-15,23 L15,23" stroke="#f6e3a1" stroke-width="0.8" opacity="0.8"/>
  <ellipse cx="0" cy="39" rx="21" ry="3" fill="#8a6a1f"/>
  <circle cx="0" cy="44" r="3.6" fill="url(#gold)" stroke="#6f5011" stroke-width="0.5"/>
</g></g>`
}

writeFileSync(
  join(out, 'corner-garland.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 170 340">
<defs>${GOLD_DEFS('gold')}
<radialGradient id="pink"><stop offset="0" stop-color="#fbd3df"/><stop offset="1" stop-color="#e27a9b"/></radialGradient>
</defs>
<style>
.bell{transform-box:view-box;transform-origin:62px 0;animation:swing 4.5s ease-in-out infinite}
@keyframes swing{0%,100%{transform:rotate(2.2deg)}50%{transform:rotate(-2.2deg)}}
@media (prefers-reduced-motion: reduce){.bell{animation:none}}
</style>
${bell(62, 62)}
${strands}
${swag}
</svg>`,
)

/* ---------- Shared pieces ---------- */
const flame = (x, y, s = 1, delay = 0) => `<g transform="translate(${x},${y}) scale(${s})">
<ellipse cx="0" cy="-8" rx="9" ry="12" fill="url(#glow)"/>
<path class="flame" style="animation-delay:${delay}s" d="M0,-18 C4,-11 5,-5 3,-1 C2,1 -2,1 -3,-1 C-5,-5 -4,-11 0,-18Z" fill="url(#flame)"/>
<path d="M0,-9 C1.5,-6 1.6,-3 0.8,-1.4 C0.3,-0.8 -0.3,-0.8 -0.8,-1.4 C-1.6,-3 -1.5,-6 0,-9Z" fill="#fff6d0"/>
</g>`

const FLAME_DEFS = `
<radialGradient id="glow"><stop offset="0" stop-color="#ffd36b" stop-opacity="0.75"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient>
<linearGradient id="flame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e8541e"/><stop offset="0.55" stop-color="#ffa31a"/><stop offset="1" stop-color="#ffe27a"/></linearGradient>`
const FLAME_STYLE = `<style>
.flame{transform-box:fill-box;transform-origin:50% 100%;animation:flick 1.6s ease-in-out infinite}
@keyframes flick{0%,100%{transform:scale(1,1)}30%{transform:scale(0.92,1.08) skewX(2deg)}60%{transform:scale(1.04,0.95) skewX(-2deg)}}
@media (prefers-reduced-motion: reduce){.flame{animation:none}}
</style>`

const lotus = (x, y, s = 1) => {
  const petal = (a, len, w, fill) =>
    `<path d="M0,0 C${-w},${-len * 0.35} ${-w * 0.7},${-len * 0.8} 0,${-len} C${w * 0.7},${-len * 0.8} ${w},${-len * 0.35} 0,0Z" transform="rotate(${a})" fill="${fill}" stroke="#c4577a" stroke-width="0.5"/>`
  return `<g transform="translate(${x},${y}) scale(${s})">
<ellipse cx="0" cy="3" rx="30" ry="6" fill="#6f8f45"/>
<ellipse cx="-2" cy="2" rx="26" ry="4" fill="#8aa95a"/>
${[-75, 75, -52, 52].map((a) => petal(a, 24, 9, 'url(#lotusBack)')).join('')}
${[-30, 30, -12, 12, 0].map((a) => petal(a, 28, 9, 'url(#lotus)')).join('')}
</g>`
}
const LOTUS_DEFS = `
<linearGradient id="lotus" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fdeef2"/><stop offset="0.6" stop-color="#f4a8bf"/><stop offset="1" stop-color="#d9577f"/></linearGradient>
<linearGradient id="lotusBack" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#f8d3de"/><stop offset="1" stop-color="#c94a72"/></linearGradient>`

const petals = (count, x0, x1, y0, y1) => {
  let s = ''
  for (let i = 0; i < count; i++) {
    const x = x0 + rnd() * (x1 - x0)
    const y = y0 + rnd() * (y1 - y0)
    s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(2 + rnd() * 2)}" ry="${f(1.2 + rnd())}" transform="rotate(${Math.round(rnd() * 180)} ${f(x)} ${f(y)})" fill="${rnd() > 0.4 ? '#ee9ab4' : '#f7c9d6'}"/>`
  }
  return s
}

let leafId = 0
// A banana leaf lying along +x: pointed tip, slight droop, two-tone halves,
// a pale midrib and fine side veins clipped to the blade.
const bananaLeaf = (x, y, rot, L, bend = 1) => {
  const id = `leafClip${leafId++}`
  const w = L * 0.16
  const d = L * 0.06 * bend // droop of the midrib at its middle
  const mid = (t) => [L * t, -4 * d * t * (1 - t) + (t > 0.85 ? 0 : 0)]
  const upper = `M0,0 C${f(L * 0.12)},${f(-w * 0.9 - d)} ${f(L * 0.62)},${f(-w * 1.15 - d * 1.6)} ${f(L)},0`
  const lower = `C${f(L * 0.62)},${f(w * 1.0 - d * 1.2)} ${f(L * 0.12)},${f(w * 0.8 - d)} 0,0Z`
  const blade = `${upper} ${lower}`
  const midrib = `M0,0 Q${f(L * 0.5)},${f(-2 * d)} ${f(L)},0`
  let veins = ''
  for (let t = 0.05; t < 0.97; t += 0.028) {
    const [mx, my] = mid(t)
    veins += `M${f(mx)},${f(my)} l${f(w * 0.75)},${f(-w * 1.4)} M${f(mx)},${f(my)} l${f(w * 0.75)},${f(w * 1.4)} `
  }
  return `<g transform="translate(${x},${y}) rotate(${rot})">
<clipPath id="${id}"><path d="${blade}"/></clipPath>
<path d="M${f(-L * 0.16)},${f(L * 0.01)} Q${f(-L * 0.06)},0 0,0" stroke="#5d8a37" stroke-width="${f(L * 0.03)}" stroke-linecap="round" fill="none"/>
<path d="${blade}" fill="url(#leafDark)"/>
<g clip-path="url(#${id})">
  <path d="${upper} ${midrib.replace(/^M0,0 Q([^ ]+) ([^ ]+)$/, '')} Q${f(L * 0.5)},${f(-2 * d)} 0,0Z" fill="url(#leafLight)"/>
  <path d="${veins}" stroke="#2f5a1d" stroke-width="0.45" opacity="0.35" fill="none"/>
</g>
<path d="${midrib}" stroke="#e3edc0" stroke-width="${f(L * 0.012)}" stroke-linecap="round" fill="none"/>
<path d="${blade}" fill="none" stroke="#3a6424" stroke-width="0.5" opacity="0.6"/>
</g>`
}
const LEAF_DEFS = `<linearGradient id="leaf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fae4a"/><stop offset="1" stop-color="#3f6b28"/></linearGradient>
<linearGradient id="leafLight" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6e9f3c"/><stop offset="1" stop-color="#9cc65e"/></linearGradient>
<linearGradient id="leafDark" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3d6a24"/><stop offset="1" stop-color="#5e8f35"/></linearGradient>`

/* ---------- Bottom-left: banana leaves, brass samai lamp, lotuses (viewBox 0 0 200 190) ---------- */
const samai = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})">
<ellipse cx="0" cy="0" rx="36" ry="7" fill="#6f5011"/>
<path d="M-34,-2 C-31,-22 -14,-28 0,-28 C14,-28 31,-22 34,-2Z" fill="url(#gold)"/>
<path d="M-26,-12 L26,-12" stroke="#f6e3a1" stroke-width="0.8" opacity="0.7"/>
<rect x="-5" y="-108" width="10" height="82" fill="url(#gold)"/>
<ellipse cx="0" cy="-36" rx="13" ry="5" fill="url(#gold)" stroke="#6f5011" stroke-width="0.4"/>
<ellipse cx="0" cy="-66" rx="9" ry="4.5" fill="url(#gold)" stroke="#6f5011" stroke-width="0.4"/>
<ellipse cx="0" cy="-94" rx="11" ry="5" fill="url(#gold)" stroke="#6f5011" stroke-width="0.4"/>
<path d="M-44,-114 C-30,-100 30,-100 44,-114 C30,-108 -30,-108 -44,-114Z" fill="url(#gold)" stroke="#6f5011" stroke-width="0.5"/>
<ellipse cx="0" cy="-114" rx="44" ry="5" fill="#b8860b" stroke="#6f5011" stroke-width="0.5"/>
<rect x="-2.5" y="-150" width="5" height="36" fill="url(#gold)"/>
<path d="M0,-176 C9,-166 9,-156 0,-150 C-9,-156 -9,-166 0,-176Z" fill="url(#gold)" stroke="#6f5011" stroke-width="0.5"/>
<circle cx="0" cy="-180" r="3" fill="url(#gold)"/>
${[-40, -20, 0, 20, 40].map((dx, i) => flame(dx, -116, 0.9, i * 0.23)).join('')}
</g>`

writeFileSync(
  join(out, 'decor-left.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 190">
<defs>${GOLD_DEFS('gold')}${FLAME_DEFS}${LOTUS_DEFS}${LEAF_DEFS}</defs>
${FLAME_STYLE}
${bananaLeaf(8, 186, -100, 150, -1)}
${bananaLeaf(10, 188, -74, 165, 1)}
${bananaLeaf(18, 188, -50, 140, 1)}
${samai(82, 184, 0.88)}
${lotus(150, 182, 0.95)}
${lotus(36, 186, 0.75)}
${petals(14, 100, 200, 178, 189)}
</svg>`,
)

/* ---------- Wide screens: carved pillar (left) and silk drape (right) ---------- */
let flutes = ''
for (let x = 34; x <= 86; x += 8) flutes += `<path d="M${x},150 L${x},520" stroke="#c9a24a" stroke-width="0.8" opacity="0.55"/>`
let carvings = ''
for (const y of [190, 330, 470]) {
  carvings += `<rect x="26" y="${y}" width="68" height="22" fill="#f3e6cc" stroke="#c9a24a" stroke-width="0.8"/>`
  for (let x = 32; x < 92; x += 10) carvings += `<circle cx="${x + 3}" cy="${y + 11}" r="3.2" fill="none" stroke="#c9a24a" stroke-width="0.7"/>`
}
let garlandLoop = ''
for (let t = 0; t <= 1; t += 0.04) {
  const x = 14 + t * 92
  const y = 132 + Math.sin(t * Math.PI) * 46
  garlandLoop += flower(x, y, 4.2, t * 25 % 2 < 1 ? 'jasmine' : 'pink')
}
writeFileSync(
  join(out, 'pillar.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 600">
<defs>
<linearGradient id="stone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9c6a0"/><stop offset="0.45" stop-color="#f8efdd"/><stop offset="1" stop-color="#cdb68a"/></linearGradient>
<radialGradient id="pink"><stop offset="0" stop-color="#fbd3df"/><stop offset="1" stop-color="#e27a9b"/></radialGradient>
</defs>
<path d="M0,60 L120,60 L112,40 L8,40Z" fill="url(#stone)" stroke="#c9a24a"/>
<path d="M10,40 C30,10 90,10 110,40Z" fill="url(#stone)" stroke="#c9a24a"/>
<circle cx="60" cy="14" r="6" fill="#d9b25a"/>
<rect x="4" y="60" width="112" height="16" fill="url(#stone)" stroke="#c9a24a"/>
<path d="M14,76 L106,76 L96,110 L24,110Z" fill="url(#stone)" stroke="#c9a24a"/>
<path d="M14,92 C4,92 2,108 12,112 M106,92 C116,92 118,108 108,112" stroke="#c9a24a" fill="none" stroke-width="1.4"/>
<rect x="22" y="110" width="76" height="40" fill="url(#stone)" stroke="#c9a24a"/>
<rect x="26" y="150" width="68" height="370" fill="url(#stone)" stroke="#c9a24a"/>
${flutes}
${carvings}
<rect x="16" y="520" width="88" height="24" fill="url(#stone)" stroke="#c9a24a"/>
<rect x="6" y="544" width="108" height="30" fill="url(#stone)" stroke="#c9a24a"/>
<rect x="0" y="574" width="120" height="26" fill="url(#stone)" stroke="#c9a24a"/>
${garlandLoop}
${[14, 106].map((x) => `<g transform="translate(0,130)">${strand(x, 150)}</g>`).join("")}
</svg>`,
)

let border = ''
for (let y = 0; y < 600; y += 9) border += `<circle cx="${f(26 + Math.sin(y / 60) * 4)}" cy="${y}" r="2" fill="#f2cf7a"/>`
let motifs = ''
for (let y = 40; y < 600; y += 46) {
  for (const x of [70, 110, 145]) motifs += `<path d="M${x},${y + (x % 20)} l4,-7 l4,7 l-4,7z" fill="#f2cf7a" opacity="0.75"/>`
}
writeFileSync(
  join(out, 'drape.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 600">
<defs>
<linearGradient id="silk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9576f"/><stop offset="0.35" stop-color="#f08a7a"/><stop offset="0.6" stop-color="#e06a72"/><stop offset="0.85" stop-color="#f3a07e"/><stop offset="1" stop-color="#c8485f"/></linearGradient>
<clipPath id="cloth"><path d="M40,0 L160,0 L160,600 L10,600 C30,470 6,360 24,240 C36,150 20,70 40,0Z"/></clipPath>
</defs>
<g clip-path="url(#cloth)">
<rect width="160" height="600" fill="url(#silk)"/>
${motifs}
<path d="M40,0 C20,70 36,150 24,240 C6,360 30,470 10,600" stroke="#e8b44c" stroke-width="22" fill="none"/>
<path d="M40,0 C20,70 36,150 24,240 C6,360 30,470 10,600" stroke="#b8862b" stroke-width="1.2" fill="none" transform="translate(9,0)"/>
<path d="M40,0 C20,70 36,150 24,240 C6,360 30,470 10,600" stroke="#b8862b" stroke-width="1.2" fill="none" transform="translate(-9,0)"/>
${border}
<path d="M90,0 C80,200 100,400 84,600" stroke="#000" stroke-opacity="0.08" stroke-width="16" fill="none"/>
<path d="M130,0 C122,200 140,400 128,600" stroke="#fff" stroke-opacity="0.12" stroke-width="12" fill="none"/>
</g>
</svg>`,
)

console.log('ok', archD.length)
