export type Range = "24h" | "7d" | "30d";

export const axisTime = (t: number, range: Range) =>
  range === "24h"
    ? new Date(t).toLocaleTimeString([], { hour: "numeric" })
    : new Date(t).toLocaleDateString([], { month: "short", day: "numeric" });

export const fullTime = (t: number) =>
  new Date(t).toLocaleString([], { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

/** Ticks on round hours or at midnight, so a date never shows twice. */
export function timeTicks([from, to]: [number, number], range: Range): number[] {
  const ticks: number[] = [];
  const d = new Date(from);
  if (range === "24h") d.setHours(Math.ceil((d.getHours() + 1) / 4) * 4, 0, 0, 0);
  else d.setHours(24, 0, 0, 0);
  while (d.getTime() <= to) {
    ticks.push(d.getTime());
    if (range === "24h") d.setHours(d.getHours() + 4);
    else d.setDate(d.getDate() + (range === "7d" ? 1 : 5));
  }
  return ticks;
}
