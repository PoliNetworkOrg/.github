import { AREAS, type Area, type AreaId, type Repo } from "../config.ts"
import { BUILDINGS, MOTION, person, tree } from "./buildings.ts"
import { sky } from "./hero.ts"
import { icon, type IconId } from "./icons.ts"
import { View } from "./iso.ts"
import { circle, measure, paragraph, rect, text, type Picture, type TextStyle } from "./svg.ts"

const fit = (content: string, width: number, style: TextStyle): TextStyle =>
  ({ ...style, size: Math.min(style.size, (style.size * width) / measure(content, style)) })

/** The sign at the entrance of a building. */
export function sign(id: AreaId, phone: boolean): Picture {
  const { letter, building, name, summary }: Area = AREAS[id]
  const width = phone ? 350 : 846
  const height = phone ? 156 : 172
  const tall = BUILDINGS[id].height
  // Lower buildings can be drawn larger: each one fills its sign.
  const scale = phone ? Math.min(15, 128 / (tall + 3.8)) : Math.min(21, 158 / (tall + 3.7))
  const view = new View(phone ? 268 : 640, phone ? 112 : 122, scale)
  const wide = id === "web" ? 1.25 : 1
  let scene = view.disc(0, 0, 0, 4.9 * wide, "grassright").replace("<ellipse", `<ellipse transform="translate(0 ${phone ? 5 : 7})"`) + view.disc(0, 0, 0, 4.9 * wide, "grass")
  scene += tree(view, -4 * wide, 0.6, 0.9) + tree(view, 0.6 * wide, -4 * wide, 1) + BUILDINGS[id].draw(view)
  scene += person(view, 1.2, 3.6, "yellowleft") + person(view, 1.9, 3.4, "brickleft") + (phone ? "" : tree(view, 4 * wide, 0.8 * wide, 0.85))
  let body = `${sky(width, height, phone ? 14 : 18)}<g clip-path="url(#frame)">${scene}</g>`
  const x = phone ? 16 : 28
  body += circle(x + 17, phone ? 34 : 45, 17, "brand") + text(x + 17, phone ? 40.5 : 51.5, letter, { size: 19, bold: true, color: "onbrand", anchor: "middle" })
  if (phone) {
    body += text(x + 44, 39, name, { size: 18, bold: true }) + text(x, 74, building, { size: 13, bold: true, color: "brand" })
    body += paragraph(x, 94, 158, summary, { size: 12.5, color: "muted" }, 16)
  } else {
    body += text(x + 48, 54, name, { size: 27, bold: true }) + text(x, 90, building, { size: 15, bold: true, color: "brand" })
    body += paragraph(x, 114, 350, summary, { size: 15, color: "muted" }, 21)
  }
  return { width, height, body, css: MOTION, title: `Building ${letter}, ${building}: ${name}. ${summary}` }
}

/** The plate on a door. Transparent margins keep the plates of a row apart, as nothing else can go between them. */
export function plate(room: string, title: string, { door, prototype }: Pick<Repo, "door" | "prototype">, phone: boolean): Picture {
  const { short, stack, icon: symbol } = door!
  const width = phone ? 350 : 282
  const height = phone ? 106 : 122
  const [w, h] = [width - 6, height - 6]
  let body = rect(3.5, 3.5, w - 1, h - 1, "card", 12, `stroke="var(--line)"`)
  body += rect(16, 17, 36, 36, "brand", 9) + icon(symbol, 23, 24, 22, "onbrand", 1.9)
  const tag = prototype ? measure("Prototype", { size: 11, bold: true }) + 14 : 0
  const right = width - 18
  body += text(62, 31, room, { size: 11.5, bold: true, color: "brand" })
  body += text(62, 50, title, fit(title, right - 62 - (phone ? tag : 0), { size: 18, bold: true }))
  if (prototype) body += rect(right - tag - 18, 17, tag, 18, "tagbg", 9) + text(right - tag - 11, 30, "Prototype", { size: 11, bold: true, color: "tag" })
  body += icon("arrow", right - 14, 17, 17, "muted", 1.9)
  body += text(17, phone ? 73 : 76, short, fit(short, right - 17, { size: 14 }))
  body += text(17, phone ? 92 : 101, stack, { size: 12, color: "muted" })
  return { width, height, body, title: `${room}, ${title}. ${short} ${stack}.${prototype ? " Prototype." : ""}` }
}

/** The buttons under the campus. */
export function button(label: string, note: string, symbol: IconId, primary: boolean, phone: boolean): Picture {
  const width = phone ? 350 : 282
  const height = phone ? 66 : 74
  const [ink, soft] = primary ? ["onbrand", "onbrand"] as const : ["ink", "muted"] as const
  let body = rect(3.5, 3.5, width - 7, height - 7, primary ? "brand" : "card", 14, primary ? "" : `stroke="var(--line)"`)
  const middle = height / 2
  body += icon(symbol, 19, middle - 12, 24, primary ? "onbrand" : "brand", 1.9)
  body += text(55, middle - 2, label, { size: 15.5, bold: true, color: ink }) + text(55, middle + 16, note, { size: 12.5, color: soft })
  return { width, height, body, title: `${label}. ${note}` }
}
