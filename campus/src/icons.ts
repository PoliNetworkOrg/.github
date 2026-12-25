import { n, stroke, v } from "./svg.ts"

/** Strokes on a 24 by 24 grid. */
const ICONS = {
  door: "M5 21h14M7 21V3h10v18M14 12v.5",
  plane: "M21 4L3 11l6 2.5L11.5 20 21 4zM9 13.5L21 4",
  poll: "M4 20V11M9.3 20V4M14.7 20v-7M20 20V8",
  browser: "M3 5h18v14H3zM3 9h18M6 7v.1M9 7v.1M7 13h6M7 16h9",
  sliders: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
  link: "M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-5.7-5.7L12 7M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 5.7 5.7L12 17",
  lock: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4M12 15v2",
  search: "M10.5 4a6.5 6.5 0 1 0 .1 0M15.5 15.5L21 21",
  pull: "M6.5 8.5v7M6.5 3.5a2.5 2.5 0 1 0 .1 0M6.5 15.5a2.5 2.5 0 1 0 .1 0M17.5 15.5a2.5 2.5 0 1 0 .1 0M17.5 15.5V10a4 4 0 0 0-4-4H11M13.5 3L10.5 6l3 3",
  tick: "M5 12.5l4.5 4.5L19 7",
  fingerprint: "M5 9.5a8 8 0 0 1 14 0M4.5 14v-1.5a7.5 7.5 0 0 1 15 0V15M8 18.5v-6a4 4 0 0 1 8 0c0 3 0 4.5-1 7M12 12.5c0 4 0 6-1 8.5",
  box: "M12 3l8.5 4.5v9L12 21l-8.5-4.5v-9zM3.5 7.5L12 12l8.5-4.5M12 12v9",
  shield: "M12 3l8 3v6c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5",
  archive: "M4 4h16v5H4zM5.5 9v11h13V9M10 13h4",
  key: "M8 8a4 4 0 1 0 .1 0M11.8 12H21v4M17 12v3",
} satisfies Record<string, string>
export type IconId = keyof typeof ICONS

export const icon = (id: IconId, x: number, y: number, size: number, color: Parameters<typeof v>[0], width = 1.7) =>
  `<g transform="translate(${n(x)} ${n(y)}) scale(${Math.round((size / 24) * 1000) / 1000})">${stroke(ICONS[id], color, width)}</g>`
