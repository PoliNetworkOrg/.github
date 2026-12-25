import { n, v, type Color } from "./svg.ts"

/**
 * The campus is built in metres and photographed from the south.
 * x runs down to the right, y runs down to the left, z runs up. Walls seen from here face either +y (the left one) or
 * +x (the right one), so every solid needs three colours: `blue`, `blueleft` and `blueright`.
 */
export type Material = "white" | "blue" | "cream" | "brick" | "yellow" | "steel" | "grass"
export type Point = [x: number, y: number, z: number]
const ACROSS = 0.866
const DOWN = 0.43
const UP = 0.9

export class View {
  readonly ox: number
  readonly oy: number
  readonly scale: number
  constructor(ox: number, oy: number, scale: number) {
    this.ox = ox
    this.oy = oy
    this.scale = scale
  }

  /** The same view, with its origin moved to a point of the ground. */
  at(x: number, y: number, z = 0): View {
    const [ox, oy] = this.project([x, y, z])
    return new View(ox, oy, this.scale)
  }

  project([x, y, z]: Point): [number, number] {
    return [this.ox + (x - y) * ACROSS * this.scale, this.oy + ((x + y) * DOWN - z * UP) * this.scale]
  }

  path(points: Point[], close = true): string {
    return points.map((point, index) => `${index ? "L" : "M"}${this.project(point).map(n).join(" ")}`).join("") + (close ? "z" : "")
  }

  face(points: Point[], color: Color, more = ""): string {
    return `<path d="${this.path(points)}" fill="${v(color)}"${more && ` ${more}`}/>`
  }

  line(points: Point[], color: Color, width: number, more = ""): string {
    return `<path d="${this.path(points, false)}" fill="none" stroke="${v(color)}" stroke-width="${n(width * this.scale)}" stroke-linecap="round" stroke-linejoin="round"${more && ` ${more}`}/>`
  }

  floor(x: number, y: number, w: number, d: number, color: Color, z = 0, more = ""): string {
    return this.face([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], color, more)
  }

  /** A pane on a wall that faces left. */
  left(x: number, y: number, z: number, w: number, h: number, color: Color, more = ""): string {
    return this.face([[x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]], color, more)
  }

  /** A pane on a wall that faces right. */
  right(x: number, y: number, z: number, d: number, h: number, color: Color, more = ""): string {
    return this.face([[x, y, z], [x, y + d, z], [x, y + d, z + h], [x, y, z + h]], color, more)
  }

  box(x: number, y: number, z: number, w: number, d: number, h: number, material: Material): string {
    return this.left(x, y + d, z, w, h, `${material}left`) + this.right(x + w, y, z, d, h, `${material}right`)
      + this.floor(x, y, w, d, material, z + h)
  }

  private radii(r: number): [number, number] {
    return [r * Math.SQRT2 * ACROSS * this.scale, r * Math.SQRT2 * DOWN * this.scale]
  }

  disc(x: number, y: number, z: number, r: number, color: Color, more = ""): string {
    const [cx, cy] = this.project([x, y, z])
    const [rx, ry] = this.radii(r)
    return `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${v(color)}"${more && ` ${more}`}/>`
  }

  /** A strip around the visible half of a cylinder, from `from` to `to` of its width (0 is left, 1 is right). */
  band(x: number, y: number, z: number, r: number, h: number, color: Color, from = 0, to = 1, more = ""): string {
    const [cx, cy] = this.project([x, y, z])
    const [rx, ry] = this.radii(r)
    const point = (share: number, lift: number) => {
      const angle = Math.PI * (1 - share)
      return `${n(cx + rx * Math.cos(angle))} ${n(cy + ry * Math.sin(angle) - lift)}`
    }
    const lift = h * UP * this.scale
    const arc = `A${n(rx)} ${n(ry)} 0 0`
    return `<path d="M${point(from, 0)}${arc} 0 ${point(to, 0)}L${point(to, lift)}${arc} 1 ${point(from, lift)}z" fill="${v(color)}"${more && ` ${more}`}/>`
  }

  cylinder(x: number, y: number, z: number, r: number, h: number, material: Material): string {
    return this.band(x, y, z, r, h, `${material}left`, 0, 0.62) + this.band(x, y, z, r, h, `${material}right`, 0.6, 1)
      + this.disc(x, y, z + h, r, material)
  }

  cone(x: number, y: number, z: number, r: number, h: number, material: Material): string {
    const [cx, cy] = this.project([x, y, z])
    const [rx, ry] = this.radii(r)
    const [tx, ty] = this.project([x, y, z + h])
    const half = (to: number, sweep: number, color: Color) =>
      `<path d="M${n(tx)} ${n(ty)}L${n(cx + rx * 0.2)} ${n(cy + ry * 0.98)}A${n(rx)} ${n(ry)} 0 0 ${sweep} ${n(cx + to * rx)} ${n(cy)}z" fill="${v(color)}"/>`
    return half(-1, 1, material) + half(1, 0, `${material}left`)
  }
}
