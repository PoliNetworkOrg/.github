import { n, stroke, v } from "./svg.ts"

/** Strokes on a 24 by 24 grid. */
const ICONS = {
  door: "M5 21h14M7 21V3h10v18M14 12v.5",
  test: "M5 3h14v18H5zM8.5 8.5l1.2 1.2 2-2.4M8.5 15.5l1.2 1.2 2-2.4M14.5 8.8h1.5M14.5 15.8h1.5",
  podium: "M3 21v-6h6v6M9 21V8h6v13M15 21v-9h6v9M2 21h20M12 3v1.5",
  sync: "M4 10a8 8 0 0 1 14.5-3.5L20 8M20 3.5V8h-4.5M20 14a8 8 0 0 1-14.5 3.5L4 16M4 20.5V16h4.5",
  laptop: "M5 5h14v11H5zM2.5 19.5h19M10 9l-2 1.7 2 1.7M13 12.5h3",
  stack: "M12 3l9 4.5-9 4.5-9-4.5zM3 12l9 4.5 9-4.5M3 16.5L12 21l9-4.5",
  plane: "M21 4L3 11l6 2.5L11.5 20 21 4zM9 13.5L21 4",
  poll: "M4 20V11M9.3 20V4M14.7 20v-7M20 20V8",
  bag: "M5 8h14l1 13H4zM8.5 11V7a3.5 3.5 0 0 1 7 0v4",
  browser: "M3 5h18v14H3zM3 9h18M6 7v.1M9 7v.1M7 13h6M7 16h9",
  sliders: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
  database: "M4 6c0-4 16-4 16 0s-16 4-16 0v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0",
  link: "M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-5.7-5.7L12 7M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 5.7 5.7L12 17",
  lock: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4M12 15v2",
  pen: "M4 16.5L15.5 5l3.5 3.5L7.5 20H4zM13 7.5L16.5 11M12 20.5h8",
  key: "M8 12a4 4 0 1 0 0 .1M12 12h9v4M17 12v3",
  rocket: "M12 3c4 3 5 7 4 12H8C7 10 8 6 12 3zM8 11l-3 4v3l3-3M16 11l3 4v3l-3-3M12 18v3M12 9v.1",
  cloud: "M7 19a4.5 4.5 0 0 1-.5-9 6 6 0 0 1 11.5 1.5A3.8 3.8 0 0 1 17.5 19z",
  palette: "M12 3a9 9 0 1 0 0 18c2 0 2-1.5 1.5-2.5-.7-1.5.2-3 2-3H18c2 0 3-1.3 3-3.5C21 7 17 3 12 3zM7.5 12v.1M9.5 8v.1M14.5 7.5v.1",
  drop: "M12 3c4 5 6.5 8 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 11 8 8 12 3zM9 14.5a3 3 0 0 0 3 3",
  shapes: "M4 13h7v7H4zM16.5 13a3.5 3.5 0 1 0 .1 0M12 3l4 7H8z",
  book: "M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14",
  compass: "M12 3a9 9 0 1 0 .1 0M15.5 8.5l-2 5-5 2 2-5z",
  spark: "M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z",
  search: "M10.5 4a6.5 6.5 0 1 0 .1 0M15.5 15.5L21 21",
  code: "M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14",
  check: "M12 3a9 9 0 1 0 .1 0M8 12.5l2.7 2.7L16 9.5",
  pull: "M6.5 8.5v7M6.5 3.5a2.5 2.5 0 1 0 .1 0M6.5 15.5a2.5 2.5 0 1 0 .1 0M17.5 15.5a2.5 2.5 0 1 0 .1 0M17.5 15.5V10a4 4 0 0 0-4-4H11M13.5 3L10.5 6l3 3",
  arrow: "M7 17L17 7M9 7h8v8",
} satisfies Record<string, string>
export type IconId = keyof typeof ICONS

export const icon = (id: IconId, x: number, y: number, size: number, color: Parameters<typeof v>[0], width = 1.7) =>
  `<g transform="translate(${n(x)} ${n(y)}) scale(${Math.round((size / 24) * 1000) / 1000})">${stroke(ICONS[id], color, width)}</g>`
