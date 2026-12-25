import { AREAS, type AreaId } from "../config.ts"
import { BUILDINGS, MOTION, lamp, person, tree } from "./buildings.ts"
import { View } from "./iso.ts"
import { circle, logo, measure, n, paragraph, random, rect, text, v, type Color, type Picture } from "./svg.ts"

const WIDTH = 18
const DEPTH = 26
/** Where each building stands. */
const PLOTS: Record<AreaId, [x: number, y: number]> = {
  web: [6.4, 3.4], infrastructure: [15, 4], community: [7.6, 12.2], study: [3.4, 19.4], design: [14.8, 16.6], docs: [11.2, 22.6],
}
export const TAGLINE = "Built by students. Built for students. Build with us."

export const sky = (width: number, height: number, radius: number) =>
  `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${v("skytop")}"/><stop offset="1" stop-color="${v("skylow")}"/></linearGradient>`
  + `<clipPath id="frame"><rect width="${n(width)}" height="${n(height)}" rx="${radius}"/></clipPath></defs>`
  + `<rect width="${n(width)}" height="${n(height)}" rx="${radius}" fill="url(#sky)"/>`

function stars(width: number, height: number, count: number): string {
  const next = random(11)
  return Array.from({ length: count }, () => circle(next() * width, next() * height, 0.5 + next() * 0.9, "star", `opacity="${n(0.4 + next() * 0.6)}"`)).join("")
}

const cloud = (x: number, y: number, s: number) =>
  `<path d="M${n(x)} ${n(y)}h${n(5 * s)}a${s} ${s} 0 0 0 0 ${-2 * s}a${1.4 * s} ${1.4 * s} 0 0 0 ${n(-2.2 * s)} ${n(-1.1 * s)}a${1.6 * s} ${1.6 * s} 0 0 0 ${n(-2.8 * s)} ${n(1.1 * s)}a${s} ${s} 0 0 0 0 ${2 * s}z" fill="${v("cloud")}" opacity=".8" class="cloud"/>`

function ground(view: View): string {
  let svg = view.left(0, DEPTH, -1, WIDTH, 1, "grassleft") + view.right(WIDTH, 0, -1, DEPTH, 1, "grassright") + view.floor(0, 0, WIDTH, DEPTH, "grass")
  const path = (x: number, y: number, w: number, d: number) => view.floor(x, y, w, d, "path")
  svg += path(0, 7.2, WIDTH, 1.2) + path(6, 5, 1.2, 21) + path(0, 19, WIDTH, 1.1) + path(12, 0, 1, 20) + view.disc(7.6, 12.2, 0, 3.6, "path")
  return svg
}

function scene(view: View): string {
  // Painted from the back to the front: whatever has the larger x + y covers the rest.
  const things: [depth: number, svg: string][] = []
  const put = (x: number, y: number, svg: string) => things.push([x + y, svg])
  for (const [id, [x, y]] of Object.entries(PLOTS)) put(x, y, BUILDINGS[id as AreaId].draw(view.at(x, y)))
  const trees: [number, number, number?][] = [
    [1.6, 6.2, 0.9], [11, 6.4, 0.8], [17.2, 0.8], [17.2, 7.9, 0.9], [0.9, 9.4], [2.7, 10.6, 1.15], [1, 12.8, 0.9], [3.8, 13.4], [2.4, 14.9, 0.8],
    [13.8, 9.6], [15.8, 9.4, 1.15], [17.2, 11, 0.8], [0.8, 22.6], [2.6, 24.4, 1.1], [4.8, 23, 0.9], [4.9, 25.2, 0.8], [7.9, 17.9, 0.9], [17.3, 13, 1.1], [17.2, 21.4, 0.9],
    [16.6, 23], [17.2, 25.2, 0.9], [14.4, 25.2, 0.8], [8, 25.2, 0.9], [10, 17.6, 0.8],
  ]
  for (const [x, y, size] of trees) put(x, y, tree(view, x, y, size))
  for (const [x, y] of [[4.6, 8.9], [11.6, 8.8], [5.6, 16.4], [13.3, 20.4], [7.6, 21], [5.4, 21.2]]) put(x, y, lamp(view, x, y))
  const people: [number, number, Color][] = [
    [3.2, 7.8, "blueleft"], [3.8, 7.5, "yellowleft"], [9.6, 7.6, "brickleft"], [6.6, 14.9, "blue"], [12.5, 12, "whiteleft"], [9.7, 16.5, "blueleft"],
    [10.4, 16.8, "brick"], [6.5, 19.4, "yellowleft"], [6.7, 23.6, "brickleft"], [15.6, 7.9, "blueleft"], [12.4, 16.4, "brickleft"], [16.6, 19.7, "yellowleft"],
  ]
  for (const [x, y, shirt] of people) put(x, y, person(view, x, y, shirt))
  return ground(view) + things.sort(([a], [b]) => a - b).map(([, svg]) => svg).join("")
}

function pin(view: View, id: AreaId, label: boolean): string {
  const [x, y] = view.project([...PLOTS[id], (BUILDINGS[id].pin ?? BUILDINGS[id].height) + 0.4])
  const { letter, name } = AREAS[id]
  const width = label ? 34 + measure(name, { size: 13, bold: true }) : 20
  const left = x - width / 2
  const top = y - 32
  return `<path d="M${n(x)} ${n(y - 1)}l-5 -8h10z" fill="${v("card")}"/>` + rect(left, top, width, 24, "card", 12, `stroke="var(--line)"`)
    + circle(left + (label ? 13 : 10), top + 12, 9, "brand") + text(left + (label ? 13 : 10), top + 16.3, letter, { size: 12, bold: true, color: "onbrand", anchor: "middle" })
    + (label ? text(left + 26, top + 16.6, name, { size: 13, bold: true }) : "")
}

export function hero(phone: boolean): Picture {
  const width = phone ? 350 : 846
  const height = phone ? 478 : 552
  const view = phone ? new View(205, 208, 8.6) : new View(495, 126, 20.8)
  let body = sky(width, height, phone ? 14 : 18) + `<g clip-path="url(#frame)">${stars(width, height * 0.45, phone ? 30 : 70)}`
  body += phone ? cloud(272, 66, 7) + cloud(30, 214, 6) : cloud(690, 70, 13) + cloud(424, 58, 8) + cloud(70, 260, 9)
  body += `${scene(view)}</g>`
  for (const id of Object.keys(PLOTS) as AreaId[]) body += pin(view, id, !phone)
  if (phone) {
    body += logo(20, 20, 30) + text(58, 40, "PoliNetwork", { size: 17, bold: true })
    body += text(20, 85, "The Open", { size: 34, bold: true }) + text(20, 119, "Source Campus", { size: 34, bold: true })
    body += paragraph(20, 146, 230, TAGLINE, { size: 14.5, color: "muted" }, 20)
    Object.values(AREAS).forEach(({ letter, name }, index) => {
      const x = 20 + (index % 2) * 165
      const y = 420 + Math.floor(index / 2) * 21
      body += circle(x + 8, y - 4.5, 8, "brand") + text(x + 8, y - 0.6, letter, { size: 11, bold: true, color: "onbrand", anchor: "middle" }) + text(x + 23, y, name, { size: 13.5, bold: true })
    })
  } else {
    body += logo(32, 30, 34) + text(76, 53, "PoliNetwork", { size: 19, bold: true })
    body += text(31, 112, "The Open", { size: 44, bold: true }) + text(31, 155, "Source Campus", { size: 44, bold: true })
    body += paragraph(32, 186, 250, TAGLINE, { size: 15.5, color: "muted" }, 21)
  }
  return {
    width, height, body, css: `${MOTION}.cloud{animation:cloud 40s ease-in-out infinite alternate}@keyframes cloud{to{transform:translateX(24px)}}`,
    title: `The Open Source Campus. ${TAGLINE} An imaginary campus with a building for each area of PoliNetwork: ${Object.values(AREAS).map(({ letter, name }) => `${letter}, ${name.toLowerCase()}`).join("; ")}.`,
  }
}
