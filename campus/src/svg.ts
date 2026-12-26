import { readFileSync } from "node:fs"
import { join } from "node:path"

type Letter = [width: number, contours: [x: number, y: number, commands: string][]]
type Face = { letters: Record<string, Letter>; kerning: Record<string, number> }
const root = join(import.meta.dirname, "..")
const faces: Record<"medium" | "bold", Face> = JSON.parse(readFileSync(join(root, "fonts", "glyphs.json"), "utf8"))
const logoSource = readFileSync(join(root, "logo.svg"), "utf8")

/** Colours that stay the same. */
const ALWAYS = {
  // Underground, and on the noticeboard, there is no day and no night.
  deep: "#0a1a38", deeper: "#071329", rock: "#12284f", vein: "#2b4c84", deepink: "#f2f7ff", deepmuted: "#a9c1e6", packet: "#ffd983",
  wood: "#a8744a", wooddark: "#7d5233", cork: "#d9ae7c", corkdark: "#c4966a", note: "#fffdf5", notealt: "#fff0b3", noteblue: "#dcebff", noteink: "#16264a", notemuted: "#5a6580", pin: "#d9432f", noteurgent: "#a8431f",
}

/** Day on a light page, night on a dark one. PoliNetwork's blue leads, brick and yellow are the accents. */
const DAY = {
  ...ALWAYS,
  ink: "#0f1f3d", muted: "#4a5a76", brand: "#1055ad", onbrand: "#ffffff", card: "#f4f8fe", line: "#cddcf0",
  tag: "#8a4b00", tagbg: "#ffecc7", skytop: "#c9e0fd", skylow: "#f2f8ff", cloud: "#ffffff", star: "#f2f8ff00",
  grass: "#c3e6cd", grassleft: "#8fc3a2", grassright: "#78ae8d", path: "#fbf4e6", stone: "#e9dfca", shade: "#0f1f3d",
  white: "#ffffff", whiteleft: "#e3ebf7", whiteright: "#c6d4ea",
  blue: "#6aa6fa", blueleft: "#2f74d8", blueright: "#1055ad",
  cream: "#fff6e2", creamleft: "#fae5b9", creamright: "#e8cb90",
  brick: "#f4ad94", brickleft: "#e0805f", brickright: "#c46346",
  yellow: "#ffdf87", yellowleft: "#ffc94d", yellowright: "#eeaf26",
  steel: "#7f93b3", steelleft: "#5b6f91", steelright: "#465875",
  leaf: "#6cc78d", leafdark: "#46a56d", trunk: "#8b6b52", skin: "#f0b78f", hair: "#3b2b2a",
  paper: "#ffffff", lit: "#8fbef5", unlit: "#b9d6fa", glow: "#2fbf83", bad: "#b3472b", good: "#14724a",
}
const NIGHT: typeof DAY = {
  ...ALWAYS,
  ink: "#f2f7ff", muted: "#afc1de", brand: "#7db4ff", onbrand: "#0a1730", card: "#101f3c", line: "#28446f",
  tag: "#ffd98a", tagbg: "#4a3a17", skytop: "#081226", skylow: "#173a70", cloud: "#2a4a7d", star: "#dbe9ff",
  grass: "#1d5257", grassleft: "#143c45", grassright: "#0f2f39", path: "#48658c", stone: "#3a5375", shade: "#020814",
  white: "#8fabd4", whiteleft: "#4d6b9c", whiteright: "#38527f",
  blue: "#5a9bf8", blueleft: "#2a69c9", blueright: "#17499a",
  cream: "#b7aa98", creamleft: "#857b72", creamright: "#625c60",
  brick: "#b86d5a", brickleft: "#8f4c3f", brickright: "#6c3933",
  yellow: "#ffdf87", yellowleft: "#e8b23f", yellowright: "#bb8826",
  steel: "#a9c2e8", steelleft: "#7b98c6", steelright: "#5b76a3",
  leaf: "#368b72", leafdark: "#24685a", trunk: "#5a4a48", skin: "#d59b78", hair: "#1c1518",
  paper: "#eaf2ff", lit: "#ffd983", unlit: "#23406f", glow: "#5ff0b0", bad: "#f3a48c", good: "#5ff0b0",
}
export type Color = keyof typeof DAY
export type Theme = "light" | "dark" | "auto"

export const v = (color: Color) => `var(--${color})`
const variables = (palette: typeof DAY) => `:root{${Object.entries(palette).map(([name, value]) => `--${name}:${value}`).join(";")}}`

export const n = (value: number) => String(Math.round(value * 10) / 10)
export const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

/** A picture says nothing about the theme: `body` is drawn once and the palette is chosen here. */
export type Picture = { width: number; height: number; title: string; body: string; css?: string }

export function document({ width, height, title, body, css = "" }: Picture, theme: Theme): string {
  const used = (palette: typeof DAY) =>
    variables(Object.fromEntries(Object.entries(palette).filter(([name]) => body.includes(`(--${name})`))) as typeof DAY)
  const colors = theme === "auto" ? `${used(DAY)}@media (prefers-color-scheme:dark){${used(NIGHT)}}` : used(theme === "dark" ? NIGHT : DAY)
  const motion = css && `${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${n(width)}" height="${n(height)}" viewBox="0 0 ${n(width)} ${n(height)}" role="img">
<title>${escape(title)}</title>
<style>${colors}${motion}</style>
${body}
</svg>
`
}

export type TextStyle = { size: number; bold?: boolean; color?: Color; anchor?: "start" | "middle" | "end" }

const faceOf = (bold?: boolean) => faces[bold ? "bold" : "medium"]

export function measure(text: string, { size, bold }: TextStyle): number {
  const { letters, kerning } = faceOf(bold)
  return [...text].reduce((sum, char, index, all) =>
    sum + (letters[char]?.[0] ?? 0) + (kerning[char + (all[index + 1] ?? "")] ?? 0), 0) * size / 1000
}

/** Text drawn as shapes: it looks the same everywhere, and no picture has to carry a font. */
export function text(x: number, y: number, content: string, style: TextStyle): string {
  const { size, bold, color = "ink", anchor = "start" } = style
  const { letters, kerning } = faceOf(bold)
  const left = x - (anchor === "start" ? 0 : measure(content, style) / (anchor === "middle" ? 2 : 1))
  let at = 0
  let d = ""
  const chars = [...content]
  chars.forEach((char, index) => {
    const [width, contours] = letters[char] ?? [0, []]
    for (const [cx, cy, commands] of contours) d += `M${cx + at} ${cy}${commands}`
    at += width + (kerning[char + (chars[index + 1] ?? "")] ?? 0)
  })
  return `<path transform="translate(${n(left)} ${n(y)}) scale(${size / 1000})" fill="${v(color)}" d="${d}"/>`
}

/** Text from GitHub, without what the font cannot draw. */
export const writable = (words: string) =>
  [...words.replace(/→/g, "to").replace(/`/g, "")].filter((char) => char in faces.medium.letters).join("").replace(/\s+/g, " ").trim()

export function wrap(content: string, width: number, style: TextStyle): string[] {
  const lines: string[] = []
  for (const word of content.split(" ")) {
    const longer = lines.length > 0 ? `${lines.at(-1)} ${word}` : word
    if (lines.length > 0 && measure(longer, style) <= width) lines[lines.length - 1] = longer
    else lines.push(word)
  }
  return lines
}

/** As many lines as there is room for, and dots where something is missing. */
export function clip(content: string, width: number, lines: number, style: TextStyle): string[] {
  const all = wrap(content, width, style)
  return all.slice(0, lines).map((line, index) => {
    if (measure(line, style) <= width && (index < lines - 1 || all.length <= lines)) return line
    while (line.length > 1 && measure(`${line}…`, style) > width) line = line.slice(0, -1)
    return `${line.trimEnd()}…`
  })
}

/** `y` is the baseline of the first line. */
export const paragraph = (x: number, y: number, width: number, content: string, style: TextStyle, leading: number) =>
  wrap(content, width, style).map((line, index) => text(x, y + index * leading, line, style)).join("")

export const rect = (x: number, y: number, width: number, height: number, fill: Color, radius = 0, more = "") =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(width)}" height="${n(height)}"${radius ? ` rx="${n(radius)}"` : ""} fill="${v(fill)}"${more && ` ${more}`}/>`
export const circle = (x: number, y: number, r: number, fill: Color, more = "") =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${v(fill)}"${more && ` ${more}`}/>`
export const stroke = (d: string, color: Color, width: number, more = "") =>
  `<path d="${d}" fill="none" stroke="${v(color)}" stroke-width="${n(width)}" stroke-linecap="round" stroke-linejoin="round"${more && ` ${more}`}/>`

/** The official logo, as it is. */
export const logo = (x: number, y: number, size: number) =>
  logoSource.trim().replace(/^<svg[^>]*>/, `<svg x="${n(x)}" y="${n(y)}" width="${n(size)}" height="${n(size)}" viewBox="0 0 960 960">`)

/** A repeatable random, so that a tree does not move at every run. */
export function random(seed: number): () => number {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 2 ** 32
  }
}
