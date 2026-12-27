export const OFFLINE_AFTER_MS = 35 * 60 * 1000;
/** Past this, a reading is too old to base today's watering call on. */
export const STALE_AFTER_MS = 3 * 60 * 60 * 1000;

export type Zone = "dry" | "good" | "wet";

export const zoneOf = (moisture: number): Zone => (moisture < 30 ? "dry" : moisture > 70 ? "wet" : "good");
export const ZONE_LABEL: Record<Zone, string> = { dry: "Dry", good: "Good", wet: "Wet" };

export function timeAgo(iso: string, now: number): string {
  const s = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 1000));
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr ago`;
  const d = Math.floor(h / 24);
  return `${d} ${d === 1 ? "day" : "days"} ago`;
}

export const inches = (mm: number) => {
  const v = mm / 25.4;
  return `${v > 0 && v < 0.01 ? "<0.01" : v.toFixed(2)} in`;
};
export const fahrenheit = (c: number) => Math.round((c * 9) / 5 + 32);
export const mph = (ms: number) => Math.round(ms * 2.237);

/** Same rule as /api/et, applied to one sensor: dry soil always, middling soil only on a thirsty day. */
export const needsWater = (moisture: number, netMm: number) => moisture < 30 || (moisture < 50 && netMm > 3);

export const sensorName = (s: { name: string; node_id: string }) =>
  s.name === "New sensor" ? `Sensor ${s.node_id.replace(/^node-?/, "")}` : s.name;
