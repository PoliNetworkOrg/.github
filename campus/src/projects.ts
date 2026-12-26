import { icon, type IconId } from "./icons.ts"
import { circle, logo, measure, paragraph, rect, stroke, text, v, type Color, type Picture } from "./svg.ts"

const WIDTH = 418
const STAGE = 176
const range = (count: number) => Array.from({ length: count }, (_, index) => index)
const pill = (x: number, y: number, label: string, fill: Color, color: Color, size = 11) =>
  rect(x, y, measure(label, { size, bold: true }) + 16, size + 9, fill, (size + 9) / 2) + text(x + 8, y + size + 2.6, label, { size, bold: true, color })
const windowFrame = (x: number, y: number, w: number, h: number) =>
  rect(x + 3, y + 5, w, h, "shade", 10, `opacity=".12"`) + rect(x, y, w, h, "card", 10, `stroke="var(--line)"`)
const dots = (x: number, y: number) => (["brickleft", "yellowleft", "leaf"] as const).map((color, index) => circle(x + index * 11, y, 3.4, color)).join("")

/** The editor of the regulations: two people in the same document, and the PDF beside it. */
function dashboard(): string {
  let svg = windowFrame(28, 20, 362, 190) + dots(44, 34)
  svg += rect(28, 48, 74, 162, "blueright") + (["Groups", "People", "Regulations", "eSign"]).map((label, index) =>
    (index === 2 ? rect(34, 55 + index * 23, 62, 18, "blueleft", 6) : "") + text(41, 68 + index * 23, label, { size: 9, bold: index === 2, color: "deepink" })).join("")
  const lines: [indent: number, width: number, color: Color][] = [[0, 62, "blueleft"], [10, 104, "steel"], [10, 60, "steel"], [10, 88, "steel"], [0, 48, "blueleft"], [10, 70, "steel"], [10, 100, "steel"]]
  lines.forEach(([indent, width, color], index) => { svg += rect(118 + indent, 62 + index * 15, width, 5, color, 2.5, `opacity=".75"`) })
  const cursor = (x: number, y: number, name: string, color: Color, type: string) =>
    `<g class="${type}">${rect(x, y - 3, 1.8, 13, color)}${rect(x, y - 14, measure(name, { size: 9, bold: true }) + 9, 12, color, 3)}${text(x + 4.5, y - 5, name, { size: 9, bold: true, color: "noteink" })}</g>`
  svg += cursor(221, 106, "Ada", "yellowleft", "type") + cursor(203, 136, "Enrico", "glow", "type late")
  svg += rect(256, 58, 118, 160, "note", 3, `stroke="var(--line)"`) + rect(286, 72, 58, 6, "noteink", 2)
  for (const row of range(8)) svg += rect(268, 90 + row * 11, row % 4 === 3 ? 58 : 94, 3.5, "steel", 1.5, `opacity=".5"`)
  return svg
}

/** A real call: `tg.groups.search`, in the routers of the backend. */
function backend(): string {
  let svg = windowFrame(28, 20, 362, 190) + dots(44, 34) + text(209, 38, "backend", { size: 10, bold: true, color: "muted", anchor: "middle" })
  const write = (x: number, y: number, parts: [string, Color][]) => {
    let at = x
    return parts.map(([words, color]) => {
      const drawn = text(at, y, words, { size: 13, bold: true, color })
      at += measure(words, { size: 13, bold: true })
      return drawn
    }).join("")
  }
  svg += write(46, 70, [["await ", "bad"], ["api.tg.groups.search.", "ink"], ["query", "brand"], ["({ query: ", "ink"], ["\"analisi\"", "good"], [" })", "ink"]])
  const rows: [string, IconId][] = [["Analisi 1", "plane"], ["Analisi 2", "plane"], ["Analisi 1 · exam prep", "plane"]]
  rows.forEach(([name], index) => {
    const y = 84 + index * 30
    svg += `<g class="row r${index}">${rect(46, y, 326, 24, "skylow", 6)}${circle(60, y + 12, 5, "glow")}${text(73, y + 16.4, name, { size: 12, bold: true })}${rect(286, y + 9, 74, 6, "line", 3)}</g>`
  })
  return svg
}

/** Spam goes, questions stay. */
function telegram(): string {
  let svg = circle(52, 42, 15, "bad") + text(52, 47, "?", { size: 15, bold: true, color: "onbrand", anchor: "middle" })
  svg += `<g class="spam">${rect(76, 24, 222, 38, "card", 12, `stroke="var(--line)"`)}${text(90, 47.5, "EARN 500 A DAY, WRITE ME!!!", { size: 12.5, bold: true })}${stroke("M88 43H288", "brickright", 2.5)}</g>`
  svg += pill(306, 33, "Removed", "bad", "onbrand")
  svg += circle(52, 94, 15, "yellowleft") + text(52, 99, "G", { size: 14, bold: true, color: "noteink", anchor: "middle" }) + rect(76, 76, 250, 38, "card", 12, `stroke="var(--line)"`) + text(90, 99.5, "Does anyone have notes for Analisi 1?", { size: 12.5 })
  svg += rect(148, 128, 214, 38, "brand", 12) + text(162, 151.5, "Sure! Sending them now", { size: 12.5, color: "onbrand" }) + circle(384, 146, 15, "glow") + text(384, 151, "S", { size: 14, bold: true, color: "noteink", anchor: "middle" })
  return svg
}

/** One account in the middle, every service around it. */
function auth(): string {
  let svg = `<g fill="none" stroke="${v("brand")}" opacity=".35"><ellipse cx="209" cy="90" rx="168" ry="66" stroke-dasharray="3 7" stroke-width="1.6"/><ellipse cx="209" cy="90" rx="112" ry="44" stroke-dasharray="3 7" stroke-width="1.6"/></g>`
  const services: [IconId, number, number][] = [["browser", 52, 66], ["sliders", 100, 146], ["plane", 366, 62], ["link", 324, 144], ["poll", 128, 34], ["lock", 296, 32]]
  for (const [symbol, x, y] of services) svg += circle(x, y, 19, "card", `stroke="var(--line)"`) + icon(symbol, x - 10, y - 10, 20, "brand", 2)
  svg += rect(148, 38, 122, 118, "shade", 16, `opacity=".1"`) + rect(146, 34, 122, 118, "card", 16, `stroke="var(--line)"`)
  svg += `<g class="scan">${icon("fingerprint", 182, 46, 50, "brand", 1.6)}</g>` + rect(158, 112, 98, 26, "brand", 13) + text(207, 129.4, "Use passkey", { size: 12, bold: true, color: "onbrand", anchor: "middle" })
  return svg
}

/** The home page, as it is: a question and a search box. */
function website(): string {
  let svg = windowFrame(28, 20, 362, 190) + dots(44, 34) + rect(140, 27, 138, 14, "skylow", 7) + text(209, 37.6, "polinetwork.org", { size: 9.5, bold: true, color: "muted", anchor: "middle" })
  svg += `<g opacity=".35">${circle(130, 130, 46, "blue")}${circle(290, 100, 50, "blueleft")}</g>`
  svg += logo(195, 56, 28) + text(209, 108, "Find groups, resources", { size: 19, bold: true, anchor: "middle" }) + text(209, 130, "and support", { size: 19, bold: true, anchor: "middle" })
  return svg + rect(119, 143, 180, 26, "card", 13, `stroke="var(--brand)" stroke-width="1.5"`) + icon("search", 129, 149, 14, "brand", 2.4) + text(150, 160.4, "Architecture", { size: 11.5, color: "muted" }) + rect(218, 149.5, 1.6, 13, "brand", 0, `class="type"`)
}

/** Three of the others at work, and the names of a few more. */
function more(): string {
  const tile = (x: number, name: string, inside: string) =>
    `<g transform="translate(${x} 20)">${rect(2, 4, 118, 112, "shade", 11, `opacity=".12"`)}${rect(0, 0, 118, 112, "card", 11, `stroke="var(--line)"`)}${text(12, 21, name, { size: 13, bold: true })}${inside}</g>`
  // A ranking, and the row that everybody looks for: their own.
  const rows = range(4).map((row) => {
    const mine = row === 2
    const y = 32 + row * 18
    return (mine ? rect(6, y, 106, 17, "brand", 5) : "") + text(13, y + 12.4, String(row + 1), { size: 10, bold: true, color: mine ? "onbrand" : "muted" })
      + (mine ? text(30, y + 12.4, "That's you!", { size: 10.5, bold: true, color: "onbrand" }) : rect(30, y + 6, [54, 44, 0, 36][row], 5, "steel", 2.5, `opacity=".55"`) + rect(94, y + 6, 12, 5, "steel", 2.5, `opacity=".55"`))
  }).join("")
  // A question of the admission test, with its four answers.
  const answers = ["A", "B", "C", "D"].map((letter, index) => {
    const y = 47 + index * 15
    const right = index === 1
    return circle(18, y + 5, 5.8, right ? "good" : "skylow", right ? "" : `stroke="var(--line)"`) + (right ? icon("tick", 13.6, y + 0.8, 8.6, "card", 3.6) : text(18, y + 7.7, letter, { size: 7.5, bold: true, color: "muted", anchor: "middle" }))
      + rect(30, y + 2.5, [58, 70, 46, 64][index], 5, right ? "good" : "steel", 2.5, right ? "" : `opacity=".55"`)
  }).join("")
  // Rooms and hours: green is a free seat.
  const free = [[0, 1, 1, 0, 1], [1, 1, 0, 0, 1], [0, 0, 1, 1, 0], [1, 0, 1, 1, 1]]
  const rooms = free.map((hours, room) => hours.map((seat, hour) => rect(11 + hour * 19.6, 32 + room * 18, 17, 15, seat ? "leaf" : "line", 4, seat ? "" : `opacity=".7"`)).join("")).join("")
  let svg = tile(26, "Rankings", rows) + tile(150, "TOL Project", rect(12, 32, 92, 5, "ink", 2.5, `opacity=".8"`) + answers) + tile(274, "Aule", rooms)
  const names = ["Glass", "Vault", "eSign", "WeBeep Sync", "Live"]
  const style = { size: 11, bold: true }
  let at = (WIDTH - names.reduce((sum, name) => sum + measure(name, style) + 24, -8)) / 2
  for (const name of names) {
    svg += pill(at, 144, name, "brand", "onbrand")
    at += measure(name, style) + 24
  }
  return svg
}

/** A letter to the IT team, and the group on the other side. */
function letter(): string {
  let svg = stroke("M214 98C246 60 262 126 292 92", "brand", 2, `stroke-dasharray="1 8" class="send"`)
  svg += rect(41, 64, 168, 96, "shade", 10, `opacity=".12"`) + rect(38, 58, 168, 98, "blueright", 10)
  svg += `<g class="lift">${rect(52, 24, 140, 104, "note", 6, `stroke="var(--line)"`)}${text(64, 45, "To: IT team", { size: 10.5, bold: true, color: "notemuted" })}${text(64, 65, "Hi! I'd like to", { size: 13, bold: true, color: "noteink" })}${text(64, 82, "build with you.", { size: 13, bold: true, color: "noteink" })}</g>`
  svg += `<path d="M38 82L122 128L206 82V146a10 10 0 0 1 -10 10H48a10 10 0 0 1 -10 -10z" fill="${v("blueleft")}"/>` + stroke("M42 153L104 118M202 153L140 118", "blueright", 1.6)
  const people: [x: number, y: number, shirt: Color][] = [[318, 62, "yellowleft"], [362, 62, "glow"], [318, 108, "blue"]]
  svg += rect(290, 34, 102, 104, "card", 18, `stroke="var(--line)"`)
  for (const [x, y, shirt] of people) svg += circle(x, y, 17, shirt) + circle(x, y - 4, 5.4, "noteink") + `<path d="M${x - 9} ${y + 10}a9 8 0 0 1 18 0z" fill="${v("noteink")}"/>`
  return svg + `<g class="scan">${circle(362, 108, 16, "card", `stroke="var(--brand)" stroke-width="2" stroke-dasharray="4 4"`)}${text(362, 112, "you", { size: 11, bold: true, color: "brand", anchor: "middle" })}</g>`
}

/** A branch that leaves `main` and comes back. */
function branch(): string {
  let svg = stroke("M24 134H394", "steel", 5, `opacity=".6"`) + stroke("M92 134C126 134 118 72 152 72H254C288 72 280 134 314 134", "brand", 5)
  for (const x of [48, 92, 200]) svg += circle(x, 134, 8, "card", `stroke="var(--steel)" stroke-width="4"`)
  for (const x of [166, 203, 240]) svg += circle(x, 72, 8, "card", `stroke="var(--brand)" stroke-width="4"`)
  svg += circle(314, 134, 17, "good") + icon("tick", 303.5, 123.5, 21, "card", 3)
  svg += pill(150, 32, "your first change", "brand", "onbrand", 12) + text(26, 160, "main", { size: 12, bold: true, color: "muted" })
  return svg + `<g class="scan">${pill(322, 88, "Merged", "good", "card", 12)}</g>`
}

type Project = { name: string; about: string; stack: string; draw: () => string }
export const PROJECTS: Record<string, Project> = {
  admin: { name: "Dashboard", about: "Hundreds of groups, all our volunteers, and a LaTeX editor where we write the rules together, live.", stack: "TanStack Start · React", draw: dashboard },
  backend: { name: "Backend", about: "One typed API behind the website, the dashboard and the bot. Change it, and the compiler tells everyone.", stack: "tRPC · Drizzle · PostgreSQL", draw: backend },
  telegram: { name: "Telegram bot", about: "Learns the spam campaigns hitting our groups, and stops them everywhere at once.", stack: "TypeScript · grammY · Redis", draw: telegram },
  auth: { name: "Auth", about: "Our own identity provider. One account, or one fingerprint, for every service we run.", stack: "Better Auth · OpenID Connect", draw: auth },
  web: { name: "Website", about: "Where new students land: groups, guides and answers, in Italian and English.", stack: "TanStack Start · Tailwind CSS", draw: website },
  more: { name: "And many more", about: "Rankings, practice for the admission test, free classrooms, and everything else we look after.", stack: "Open them all", draw: more },
}

/** The two ways in, under the noticeboard. */
export const WAYS: Record<string, Project> = {
  team: { name: "Join the IT group", about: "Write us an email and come into the group. You will find our IT team there too.", stack: "it@polinetwork.org", draw: letter },
  solo: { name: "Go on your own", about: "Take a note, fork the repository and open a pull request. You don't have to ask first.", stack: "Pick an issue", draw: branch },
}

export function card({ name, about, stack, draw }: Project): Picture {
  const height = 270
  let body = `<defs><linearGradient id="stage" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${v("skytop")}"/><stop offset="1" stop-color="${v("skylow")}"/></linearGradient><clipPath id="frame"><path d="M4 ${STAGE}V20a16 16 0 0 1 16 -16H398a16 16 0 0 1 16 16V${STAGE}z"/></clipPath></defs>`
  body += rect(4.5, 4.5, WIDTH - 9, height - 9, "card", 16, `stroke="var(--line)"`) + `<g clip-path="url(#frame)"><path d="M4 4H414V${STAGE}H4z" fill="url(#stage)"/>${draw()}</g>`
  body += text(22, STAGE + 32, name, { size: 21, bold: true }) + text(396, STAGE + 30, stack, { size: 11.5, bold: true, color: "brand", anchor: "end" })
  body += paragraph(22, STAGE + 56, 372, about, { size: 14.5, color: "muted" }, 20)
  return {
    width: WIDTH, height, body, title: `${name}. ${about}`,
    css: ".type{animation:type 1.1s steps(1) infinite}.late{animation-delay:-.6s}@keyframes type{50%{opacity:.25}}"
      + ".row{animation:row 7s ease-out infinite}.r1{animation-delay:.18s}.r2{animation-delay:.36s}@keyframes row{0%{opacity:0;transform:translateY(5px)}5%,100%{opacity:1;transform:none}}"
      + ".spam{animation:spam 6s ease-in-out infinite}@keyframes spam{0%,30%{opacity:1}45%,90%{opacity:.35}}.lift{animation:lift 5s ease-in-out infinite}@keyframes lift{50%{transform:translateY(-6px)}}.send{animation:send 1.6s linear infinite}@keyframes send{to{stroke-dashoffset:-18}}.scan{animation:scan 3s ease-in-out infinite}@keyframes scan{50%{opacity:.45}}",
  }
}

export function button(label: string, symbol: IconId, primary: boolean): Picture {
  const width = 282
  const height = 60
  const style = { size: 16, bold: true }
  const left = (width - measure(label, style) - 32) / 2
  const color = primary ? "onbrand" : "ink"
  return {
    width, height, title: label,
    body: rect(3.5, 3.5, width - 7, height - 7, primary ? "brand" : "card", 26, primary ? "" : `stroke="var(--line)"`) + icon(symbol, left, 19, 22, primary ? "onbrand" : "brand", 2) + text(left + 32, 35.6, label, { ...style, color }),
  }
}
