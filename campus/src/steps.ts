import { sky } from "./hero.ts"
import { icon, type IconId } from "./icons.ts"
import { View } from "./iso.ts"
import { circle, paragraph, text, type Picture } from "./svg.ts"

const STEPS: [icon: IconId, title: string, note: string][] = [
  ["door", "Pick a project", "One you already use"],
  ["search", "Find an issue", "Small and unassigned"],
  ["book", "Read the guide", "README and CONTRIBUTING"],
  ["code", "Change one thing", "On your own branch"],
  ["check", "Run the checks", "The same ones CI runs"],
  ["pull", "Open the PR", "You are a contributor"],
]

/** A flight of steps: from choosing a project up to the pull request. */
export function steps(phone: boolean): Picture {
  const width = phone ? 350 : 846
  const height = phone ? 380 : 318
  const scale = phone ? 11.6 : 28
  const gap = phone ? 5.5 : 5.75
  const rise = phone ? 1.05 : 0.8
  const view = new View(phone ? 37 : 74, phone ? 172 : 214, scale)
  const edge = 2.6
  let body = sky(width, height, phone ? 14 : 18)
  body += `<g clip-path="url(#frame)">`
  let icons = ""
  STEPS.forEach(([symbol, title, note], index) => {
    const x = (index * gap) / 2
    const y = (-index * gap) / 2
    const tall = 0.6 + index * rise
    const last = index === STEPS.length - 1
    const here = view.at(x, y)
    body += here.box(-edge / 2, -edge / 2, 0, edge, edge, tall, last ? "yellow" : index % 2 ? "white" : "blue")
    const [cx, cy] = here.project([0, 0, tall])
    const size = phone ? 15 : 21
    icons += circle(cx, cy - size - (phone ? 7 : 12), size, last ? "brand" : "card") + icon(symbol, cx - size * 0.6, cy - size * 1.6 - (phone ? 7 : 12), size * 1.2, last ? "onbrand" : "brand", 1.9)
    if (phone) {
      const left = 20 + (index % 2) * 162
      const top = 226 + Math.floor(index / 2) * 48
      body += circle(left + 9, top + 9, 10, "brand") + text(left + 9, top + 13, String(index + 1), { size: 11.5, bold: true, color: "onbrand", anchor: "middle" })
      body += text(left + 26, top + 8, title, { size: 13.5, bold: true }) + paragraph(left + 26, top + 23, 134, note, { size: 11, color: "muted" }, 14)
    } else {
      const [middle, base] = here.project([0, 0, 0])
      body += text(middle, base + 58, `${index + 1}. ${title}`, { size: 13.5, bold: true, anchor: "middle" })
      note.length > 20
        ? (body += [note.split(" ").slice(0, Math.ceil(note.split(" ").length / 2)).join(" "), note.split(" ").slice(Math.ceil(note.split(" ").length / 2)).join(" ")]
          .map((line, row) => text(middle, base + 74 + row * 14, line, { size: 12, color: "muted", anchor: "middle" })).join(""))
        : (body += text(middle, base + 74, note, { size: 12, color: "muted", anchor: "middle" }))
    }
  })
  return { width, height, body: `${body}</g>${icons}`, title: `Six steps to a first pull request: ${STEPS.map(([, title], index) => `${index + 1}, ${title.toLowerCase()}`).join("; ")}.` }
}
