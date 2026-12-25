import { BUILDINGS, MOTION, person, tree } from "./buildings.ts"
import { icon, type IconId } from "./icons.ts"
import { View, type Material } from "./iso.ts"
import { circle, measure, n, paragraph, random, rect, stroke, text, v, type Picture } from "./svg.ts"

/** What runs on the cluster. Everything here is deployed by PoliNetworkOrg/polinetwork-cd. */
const SERVICES: [name: string, x: number, y: number, height: number, material: Material][] = [
  ["Website", 0.4, 0.3, 2.1, "blue"], ["Dashboard", 3.9, 0.3, 2.1, "brick"], ["Auth", 7.4, 0.3, 2.1, "yellow"],
  ["Telegram bot", 0.4, 4.7, 1.5, "blue"], ["Backend", 3.9, 4.7, 2.1, "white"], ["Short links", 7.4, 4.7, 1.5, "blue"],
]
const FACTS: [IconId, string, string][] = [
  ["shield", "No door on the internet", "Visitors come in through an outgoing tunnel."],
  ["key", "No secrets in Git", "They stay in a vault. The rest is open source."],
  ["archive", "A backup every 6 hours", "Encrypted before it leaves the server."],
]

const range = (count: number) => Array.from({ length: count }, (_, index) => index)

function cabinet(view: View, x: number, y: number, height: number, material: Material): string {
  let svg = view.box(x, y, 0, 2, 2, height, material)
  for (const shelf of range(Math.floor((height - 0.3) / 0.45))) {
    const z = 0.25 + shelf * 0.45
    svg += view.left(x + 0.18, y + 2, z, 1.64, 0.28, "deeper", `opacity=".55"`)
    for (const led of range(4)) svg += view.left(x + 0.32 + led * 0.3, y + 2, z + 0.09, 0.15, 0.1, (led + shelf) % 3 ? "glow" : "packet", `class="led d${(led * 2 + shelf + Math.round(x)) % 4}"`)
    svg += view.right(x + 2, y + 0.18, z, 1.64, 0.28, "deeper", `opacity=".4"`)
  }
  return svg
}

/** A pipe with something running through it. */
const pipe = (d: string, wide: number) =>
  stroke(d, "vein", wide) + stroke(d, "deeper", wide - 5) + `<path d="${d}" fill="none" stroke="${v("packet")}" stroke-width="${n(wide - 8)}" stroke-linecap="round" stroke-dasharray="1 38" class="flow"/>`

const label = (x: number, y: number, content: string, size: number) => {
  const width = measure(content, { size, bold: true }) + size * 1.3
  return rect(x - width / 2, y - size * 1.05, width, size * 1.75, "deeper", size * 0.87, `opacity=".9"`) + text(x, y + size * 0.18, content, { size, bold: true, color: "deepink", anchor: "middle" })
}

function machine(x: number, y: number, symbol: IconId, step: string, title: string, note: string, side: 1 | -1, size: number): string {
  const anchor = side === 1 ? "start" : "end"
  const at = x + side * (size + 10)
  return circle(x, y, size, "rock", `stroke="var(--vein)" stroke-width="3"`) + icon(symbol, x - size * 0.55, y - size * 0.55, size * 1.1, "packet", 2)
    + text(at, y - 4, `${step}${title}`, { size: 14.5, bold: true, color: "deepink", anchor }) + text(at, y + 13, note, { size: 12, color: "deepmuted", anchor })
}

/** The campus from the side: what students see above, what keeps it going below. */
export function underground(phone: boolean): Picture {
  const width = phone ? 350 : 846
  const height = phone ? 660 : 648
  const soil = phone ? 118 : 132
  const next = random(31)
  let body = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${v("skytop")}"/><stop offset="1" stop-color="${v("skylow")}"/></linearGradient>`
    + `<linearGradient id="soil" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${v("rock")}"/><stop offset=".5" stop-color="${v("deep")}"/><stop offset="1" stop-color="${v("deeper")}"/></linearGradient>`
    + `<clipPath id="frame"><rect width="${width}" height="${height}" rx="${phone ? 14 : 18}"/></clipPath></defs><g clip-path="url(#frame)">`
  body += `<path d="M0 0H${width}V${soil + 10}H0z" fill="url(#sky)"/><path d="M0 ${soil}H${width}V${height}H0z" fill="url(#soil)"/>`
  // Stones, and layers of ground.
  for (const _ of range(phone ? 16 : 44)) {
    const [x, y, r] = [next() * width, soil + 40 + next() * (height - soil - 60), 2 + next() * 6]
    body += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r * 1.6)}" ry="${n(r)}" fill="${v("vein")}" opacity=".14"/>`
  }
  // The pipes start under the grass.
  const view = phone ? new View(158, 318, 14.4) : new View(418, 282, 27.5)
  const [leftIn, rightIn] = [view.project([-0.3, 7.6, -0.4]), view.project([10.4, 1.4, -0.4])]
  const [ax, bx] = phone ? [40, 310] : [92, 754]
  const [ay, by, dy] = phone ? [182, 182, 232] : [214, 224, 318]
  body += pipe(`M${ax} ${soil}V${dy}Q${ax} ${n(leftIn[1])} ${ax + 40} ${n(leftIn[1])}H${n(leftIn[0] + 20)}`, phone ? 12 : 15)
  body += pipe(`M${bx} ${soil}V${n(rightIn[1] - 40)}Q${bx} ${n(rightIn[1])} ${bx - 40} ${n(rightIn[1])}H${n(rightIn[0] - 20)}`, phone ? 12 : 15)
  // The grass, and what stands on it.
  body += `<path d="M0 ${soil}H${width}V${soil + 13}H0z" fill="${v("grassleft")}"/><path d="M0 ${soil - 12}H${width}V${soil + 1}H0z" fill="${v("grass")}"/>`
  const spots: [keyof typeof BUILDINGS, number][] = phone ? [["web", 175]] : [["aule", 234], ["web", 440], ["admin", 628]]
  for (const [id, x] of spots) body += BUILDINGS[id].draw(new View(x, soil - (phone ? 30 : 28) - (id === "web" ? 7 : 0), phone ? 12 : 12.6))
  const near = new View(0, soil - 6, phone ? 15 : 17)
  const stand = (x: number, draw: (view: View) => string) => draw(new View(x, near.oy, near.scale))
  for (const x of phone ? [96, 262] : [30, 154, 326, 540, 706, 814]) body += stand(x, (at) => tree(at, 0, 0, 1))
  body += stand(ax, (at) => person(at, 0, 0, "yellowleft")) + stand(bx, (at) => person(at, 0, 0, "brickleft")) + stand(bx + (phone ? 14 : 18), (at) => person(at, 0, 0, "blueleft"))
  body += `<g class="float">${circle(ax, soil - (phone ? 42 : 50), 13, "brand")}${icon("pull", ax - 8, soil - (phone ? 50 : 58), 16, "onbrand", 2.2)}</g>`
  // The server room.
  body += view.box(-0.8, -0.8, -0.9, 11.4, 8.8, 0.9, "steel") + view.floor(-0.4, -0.4, 10.6, 8, "rock")
  for (const [, x, y, tall, material] of SERVICES) body += cabinet(view, x, y, tall, material)
  if (!phone) for (const [name, x, y, tall] of SERVICES) {
    const [cx, cy] = view.project([x + 1, y + 1, tall])
    body += label(cx, cy - 2, name, 12.5)
  }
  if (phone) {
    body += machine(ax, ay, "box", "", "Build", "from your merge", 1, 17) + machine(bx, by, "shield", "", "Tunnel", "from Cloudflare", -1, 17)
    const names = [SERVICES.slice(0, 3), SERVICES.slice(3)]
    names.forEach((row, index) => { body += text(175, 468 + index * 17, row.map(([name]) => name).join("  ·  "), { size: 12, bold: true, color: "deepink", anchor: "middle" }) })
    FACTS.forEach(([symbol, title, note], index) => {
      const y = 520 + index * 46
      body += icon(symbol, 22, y - 14, 26, "packet", 1.8) + text(60, y - 3, title, { size: 14.5, bold: true, color: "deepink" }) + text(60, y + 14, note, { size: 12, color: "deepmuted" })
    })
  } else {
    body += machine(ax, ay, "pull", "1. ", "Merge", "A pull request is approved", 1, 23) + machine(ax, dy - 18, "box", "2. ", "Build", "GitHub packs it up", 1, 23)
    const [, base] = leftIn
    body += text(48, base + 32, "3. Live", { size: 14.5, bold: true, color: "deepink" }) + paragraph(48, base + 50, 190, "Flux swaps it in. The old one stops only when the new one works.", { size: 12, color: "deepmuted" }, 16)
    body += machine(bx, by, "browser", "", "A student opens the site", "Cloudflare meets them first", -1, 23)
    FACTS.forEach(([symbol, title, note], index) => {
      const x = 34 + index * 268
      body += icon(symbol, x, 583, 32, "packet", 1.6) + text(x + 44, 595, title, { size: 14.5, bold: true, color: "deepink" }) + paragraph(x + 44, 613, 200, note, { size: 12, color: "deepmuted" }, 15)
    })
  }
  return {
    width, height, body: `${body}</g>`,
    css: `${MOTION}.flow{animation:flow 2.6s linear infinite}@keyframes flow{from{stroke-dashoffset:39}to{stroke-dashoffset:0}}`,
    title: `Under the campus, one Kubernetes server runs ${SERVICES.map(([name]) => name).join(", ")}. You merge a pull request, GitHub builds it, and Flux puts it live. ${FACTS.map(([, title, note]) => `${title}: ${note}`).join(" ")}`,
  }
}
