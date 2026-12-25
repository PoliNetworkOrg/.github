import type { BuildingId } from "../config.ts"
import { View, type Point } from "./iso.ts"
import { circle, logo, n, random, stroke, v, type Color } from "./svg.ts"

const range = (count: number) => Array.from({ length: count }, (_, index) => index)

/** Some rooms have the light on, always the same ones. */
const light = (next: () => number): Color => (next() < 0.62 ? "lit" : "unlit")

/** Aule: three round lecture halls that share a roof, after Gio Ponti's Trifoglio in Leonardo. */
function studyHall(view: View): string {
  const next = random(7)
  const lobe = (x: number, y: number) => {
    let svg = view.cylinder(x, y, 0, 1.75, 2.5, "white")
    for (const z of [0.45, 1.45]) {
      for (const pane of range(9)) svg += view.band(x, y, z, 1.75, 0.6, light(next), 0.045 + pane * 0.102, 0.045 + pane * 0.102 + 0.08)
    }
    return svg + view.disc(x, y, 2.5, 1.45, "blue")
  }
  return lobe(-1.1, -1.1) + lobe(1.55, -0.55) + lobe(-0.55, 1.55)
    + view.cylinder(0, 0, 2.5, 0.6, 0.35, "yellow")
    + view.box(1.35, 1.35, 0, 0.7, 0.7, 1.1, "blue") + view.left(1.5, 2.05, 0, 0.4, 0.8, "lit")
}

/** The Telegram bot: a canopy over the tables where everybody ends up. */
function commons(view: View): string {
  let svg = view.disc(0, 0, 0, 3.1, "path") + view.disc(0, 0, 0, 2.6, "stone", `opacity=".6"`)
  const post = (x: number, y: number) => view.box(x, y, 0, 0.16, 0.16, 1.9, "steel")
  svg += post(-1.7, -1.7) + post(1.55, -1.7)
  svg += table(view, -0.6, -0.5) + person(view, 0.5, -0.9, "yellowleft") + person(view, -1.3, 0.3, "blueleft") + table(view, 0.7, 0.8)
    + person(view, 0.2, 1.4, "brickleft")
  svg += post(-1.7, 1.55) + post(1.55, 1.55)
  svg += view.box(-2, -2, 1.9, 4, 4, 0.28, "blue") + view.floor(-1.6, -1.6, 3.2, 3.2, "blueleft", 2.18, `opacity=".45"`)
  const [x, y] = view.project([0, 0, 2.2])
  const s = view.scale
  const bubble = (dx: number, dy: number, w: number, color: Color, tail: number) =>
    `<rect x="${n(x + dx * s)}" y="${n(y + dy * s)}" width="${n(w * s)}" height="${n(1.05 * s)}" rx="${n(0.4 * s)}" fill="${v(color)}"/>`
    + `<path d="M${n(x + tail * s)} ${n(y + (dy + 0.9) * s)}l${n(0.1 * s)} ${n(0.6 * s)}l${n(0.45 * s)} ${n(-0.6 * s)}z" fill="${v(color)}"/>`
  svg += `<g class="float">${bubble(-1.7, -1.7, 1.9, "paper", -1.2)}${range(3).map((dot) => circle(x + (-1.25 + dot * 0.5) * s, y - 1.17 * s, 0.13 * s, "blueright")).join("")}</g>`
    + `<g class="float late">${bubble(0.4, -2.5, 1.6, "yellowleft", 1)}${stroke(`M${n(x + 0.75 * s)} ${n(y - 2.12 * s)}h${n(0.9 * s)}M${n(x + 0.75 * s)} ${n(y - 1.8 * s)}h${n(0.5 * s)}`, "hair", 0.12 * s)}</g>`
  return svg
}

/** The website: the public face of the campus, after the main building in Piazza Leonardo da Vinci. */
function mainHall(view: View): string {
  const next = random(23)
  let svg = view.floor(-5, 1.4, 10, 1.7, "path") + view.box(-4.6, -1.4, 0, 9.2, 2.8, 2.5, "cream")
  for (const z of [0.4, 1.45]) {
    for (const bay of range(12)) {
      if (bay < 4 || bay > 7) svg += view.left(-4.3 + bay * 0.74, 1.4, z, 0.42, 0.68, light(next))
    }
    for (const bay of range(3)) svg += view.right(4.6, -1.1 + bay * 0.82, z, 0.45, 0.68, light(next))
  }
  svg += view.floor(-4.35, -1.15, 8.7, 2.3, "creamleft", 2.5)
  // The portico: taller, a step forward, with its columns and its pediment.
  svg += view.box(-1.6, -1, 0, 3.2, 2.9, 3, "cream") + view.left(-1.35, 1.9, 0.15, 2.7, 2.1, "creamright")
  for (const door of range(3)) svg += view.left(-1.1 + door * 0.85, 1.9, 0.15, 0.5, 1.5, "lit")
  svg += view.box(-1.8, 1.9, 0, 3.6, 0.7, 0.15, "white")
  for (const column of range(4)) svg += view.box(-1.55 + column * 0.95, 2.2, 0.15, 0.24, 0.24, 2.1, "white")
  svg += view.box(-1.75, 1.8, 2.25, 3.5, 0.75, 0.35, "white")
  const ridge: Point[] = [[-1.75, 2.55, 2.6], [1.75, 2.55, 2.6], [0, 2.55, 3.55]]
  svg += view.face([[1.75, -1, 2.6], [1.75, 2.55, 2.6], [0, 2.55, 3.55], [0, -1, 3.55]], "blueright") + view.face(ridge, "blueleft")
  svg += view.face([[-1.2, 2.55, 2.72], [1.2, 2.55, 2.72], [0, 2.55, 3.36]], "white")
  // The flag.
  svg += view.line([[0, 0.6, 3.5], [0, 0.6, 6]], "steelleft", 0.09)
  const [x, y] = view.project([0, 0.6, 6])
  const s = view.scale
  return svg + `<g class="wave" style="transform-origin:${n(x)}px ${n(y)}px"><path d="M${n(x)} ${n(y)}q${n(0.6 * s)} ${n(-0.3 * s)} ${n(1.2 * s)} 0t${n(1.2 * s)} 0v${n(1.45 * s)}q${n(-0.6 * s)} ${n(0.3 * s)} ${n(-1.2 * s)} 0t${n(-1.2 * s)} 0z" fill="${v("blueleft")}"/>${logo(x + 0.68 * s, y + 0.2 * s, 1.05 * s)}</g>`
}

/** Infrastructure: servers humming inside the gasometer of Bovisa. */
function gasometer(view: View): string {
  const RADIUS = 2.5
  const TOP = 5.4
  const COLUMNS = 14
  const spot = (index: number, z: number): Point => {
    const angle = (index / COLUMNS) * 2 * Math.PI + 0.1
    return [RADIUS * Math.cos(angle), RADIUS * Math.sin(angle), z]
  }
  const levels = [0, 1.8, 3.6, TOP]
  const frame = (front: boolean) => range(COLUMNS).map((index) => {
    const [ax, ay] = spot(index, 0)
    const [bx, by] = spot(index + 1, 0)
    if (ax + ay + bx + by > 0 !== front) return ""
    const [color, more]: [Color, string] = front ? ["steelleft", ""] : ["steel", `opacity=".55"`]
    let bars = view.line([spot(index, 0), spot(index, TOP)], color, 0.09, more)
      + view.line([spot(index + 1, 0), spot(index + 1, TOP)], color, 0.09, more)
    levels.slice(1).forEach((z, level) => {
      bars += view.line([spot(index, z), spot(index + 1, z)], color, 0.1, more)
      if (index % 2 === level % 2) bars += view.line([spot(index, levels[level]), spot(index + 1, z)], color, 0.05, more)
      else bars += view.line([spot(index + 1, levels[level]), spot(index, z)], color, 0.05, more)
    })
    return bars
  }).join("")
  let svg = view.disc(0, 0, 0, 2.95, "stone") + frame(false) + view.cylinder(0, 0, 0, 1.75, 3.7, "blue")
  for (const rack of range(4)) {
    svg += view.band(0, 0, 0.35 + rack * 0.82, 1.75, 0.55, "shade", 0.1, 0.9, `opacity=".38"`)
    for (const led of range(9)) {
      const from = 0.14 + led * 0.083
      svg += view.band(0, 0, 0.55 + rack * 0.82, 1.75, 0.15, (led * 3 + rack) % 4 ? "glow" : "yellowleft", from, from + 0.04, `class="led d${(led + rack * 2) % 4}"`)
    }
  }
  return svg + view.disc(0, 0, 3.7, 1.35, "blueleft") + frame(true)
}

/** The dashboard: the sawtooth sheds of Bovisa, and the largest pencil on campus. */
function workshop(view: View): string {
  const W = 4.4
  const TOOTH = 1.5
  let svg = view.box(-2.6, -2.25, 0, W, 4.5, 1.5, "brick")
  for (const tooth of range(3)) {
    const y = -2.25 + tooth * TOOTH
    svg += view.face([[-2.6, y, 1.5], [W - 2.6, y, 1.5], [W - 2.6, y + TOOTH, 2.5], [-2.6, y + TOOTH, 2.5]], "white")
    svg += view.face([[W - 2.6, y, 1.5], [W - 2.6, y + TOOTH, 1.5], [W - 2.6, y + TOOTH, 2.5]], "brickright")
    svg += view.left(-2.6, y + TOOTH, 1.5, W, 1, "brickleft")
    for (const pane of range(5)) svg += view.left(-2.45 + pane * 0.84, y + TOOTH, 1.62, 0.7, 0.72, pane === tooth ? "unlit" : "lit")
  }
  for (const pane of range(4)) svg += view.left(-2.3 + pane * 0.74, 2.25, 0.5, 0.5, 0.6, pane === 1 ? "unlit" : "lit")
  svg += view.left(0.75, 2.25, 0, 0.8, 1.15, "blueright")
  for (const pane of range(3)) svg += view.right(W - 2.6, -1.75 + pane * 1.35, 0.5, 0.8, 0.6, pane === 2 ? "unlit" : "lit")
  const pencil: [number, number] = [3, 1.6]
  return svg + view.disc(...pencil, 0, 0.75, "stone") + view.cylinder(...pencil, 0, 0.42, 0.35, "brick") + view.cylinder(...pencil, 0.35, 0.42, 0.25, "steel")
    + view.cylinder(...pencil, 0.6, 0.42, 2.7, "yellow") + view.cone(...pencil, 3.3, 0.42, 1, "cream") + view.cone(...pencil, 4.02, 0.12, 0.28, "blue")
}

/** The backend: a library made of its books, where everything is kept. */
function library(view: View): string {
  const next = random(5)
  const book = (x: number, y: number, z: number, w: number, d: number, cover: "blue" | "brick" | "yellow" | "white") => {
    let svg = view.box(x, y, z, w, d, 0.14, cover) + view.box(x + 0.12, y + 0.12, z + 0.14, w - 0.24, d - 0.24, 0.72, "white")
    // The spine is on the right, the pages on the left are the windows.
    for (const pane of range(Math.floor((w - 0.5) / 0.52))) svg += view.left(x + 0.3 + pane * 0.52, y + d - 0.12, z + 0.28, 0.36, 0.42, light(next))
    return svg + view.right(x + w - 0.02, y, z, d, 1, `${cover}right`) + view.right(x + w, y + d * 0.3, z + 0.35, d * 0.4, 0.3, "white", `opacity=".7"`)
      + view.box(x, y, z + 0.86, w, d, 0.14, cover)
  }
  return book(-2.4, -1.8, 0, 4.8, 3.6, "blue") + book(-2.1, -1.7, 1, 4.2, 3.2, "yellow") + book(-2.4, -1.5, 2, 4.3, 3.1, "brick") + book(-1.9, -1.5, 3, 3.8, 2.8, "white")
    + view.face([[-1.2, 1.3, 4], [-0.8, 1.3, 4], [-0.8, 1.3, 2.7], [-1, 1.3, 2.95], [-1.2, 1.3, 2.7]], "blueleft")
    + view.left(0.6, 1.8, 0.02, 0.8, 0.86, "blueright") + view.left(0.72, 1.8, 0.02, 0.56, 0.7, "lit")
}

export function tree(view: View, x: number, y: number, size = 1): string {
  const [cx, cy] = view.project([x, y, 0])
  const s = view.scale * size
  return view.disc(x, y, 0, 0.42 * size, "shade", `opacity=".14"`)
    + `<path d="M${n(cx)} ${n(cy)}v${n(-0.9 * s)}" stroke="${v("trunk")}" stroke-width="${n(0.17 * s)}" stroke-linecap="round"/>`
    + `<ellipse cx="${n(cx)}" cy="${n(cy - 1.45 * s)}" rx="${n(0.72 * s)}" ry="${n(0.88 * s)}" fill="${v("leafdark")}"/>`
    + `<ellipse cx="${n(cx - 0.14 * s)}" cy="${n(cy - 1.6 * s)}" rx="${n(0.52 * s)}" ry="${n(0.64 * s)}" fill="${v("leaf")}"/>`
}

export function person(view: View, x: number, y: number, shirt: Color): string {
  const [cx, cy] = view.project([x, y, 0])
  const s = view.scale
  return view.disc(x, y, 0, 0.2, "shade", `opacity=".18"`)
    + `<path d="M${n(cx)} ${n(cy - 0.12 * s)}v${n(-0.32 * s)}" stroke="${v("steelright")}" stroke-width="${n(0.24 * s)}" stroke-linecap="round"/>`
    + `<path d="M${n(cx)} ${n(cy - 0.52 * s)}v${n(-0.28 * s)}" stroke="${v(shirt)}" stroke-width="${n(0.38 * s)}" stroke-linecap="round"/>`
    + circle(cx, cy - 1.18 * s, 0.2 * s, "skin")
    + `<path d="M${n(cx - 0.21 * s)} ${n(cy - 1.18 * s)}a${n(0.21 * s)} ${n(0.21 * s)} 0 0 1 ${n(0.42 * s)} 0q${n(-0.2 * s)} ${n(-0.12 * s)} ${n(-0.42 * s)} 0z" fill="${v("hair")}"/>`
}

function table(view: View, x: number, y: number): string {
  return view.box(x - 0.45, y - 0.45, 0.35, 0.9, 0.9, 0.1, "white") + view.left(x - 0.1, y + 0.1, 0.45, 0.4, 0.26, "lit")
}

export function lamp(view: View, x: number, y: number): string {
  const [cx, cy] = view.project([x, y, 2])
  return view.line([[x, y, 0], [x, y, 2]], "steelright", 0.08) + circle(cx, cy, view.scale * 0.42, "yellow", `opacity=".25"`) + circle(cx, cy, view.scale * 0.17, "yellow")
}

/** `pin` is where its label points on the map, when that is not the very top. */
export const BUILDINGS: Record<BuildingId, { draw: (view: View) => string; height: number; pin?: number }> = {
  aule: { draw: studyHall, height: 2.9 },
  telegram: { draw: commons, height: 4.4 },
  web: { draw: mainHall, height: 6 },
  infrastructure: { draw: gasometer, height: 5.4 },
  admin: { draw: workshop, height: 5, pin: 3 },
  backend: { draw: library, height: 4 },
}

/** Everything that moves. `document` stops it for readers who ask for less motion. */
export const MOTION = ".float{animation:float 5s ease-in-out infinite}.late{animation-delay:-2.5s}@keyframes float{50%{transform:translateY(-4px)}}"
  + ".wave{animation:wave 4s ease-in-out infinite}@keyframes wave{50%{transform:skewY(5deg) scaleX(.95)}}"
  + ".led{animation:led 3s steps(1) infinite}.d1{animation-delay:-.7s}.d2{animation-delay:-1.6s}.d3{animation-delay:-2.3s}@keyframes led{0%{opacity:1}55%{opacity:.25}75%{opacity:1}}"
