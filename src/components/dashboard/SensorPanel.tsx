"use client";

import Link from "next/link";
import { OFFLINE_AFTER_MS, sensorName, timeAgo, zoneOf, ZONE_LABEL } from "@/lib/dashboard/format";

export interface SensorItem {
  id: string;
  name: string;
  node_id: string;
  moisture: number | null;
  created_at: string | null;
  /** Readings from the last 24 hours, oldest first. */
  day: { t: number; m: number }[];
}

export default function SensorPanel({ sensors, now }: { sensors: SensorItem[]; now: number }) {
  if (sensors.length === 0) {
    return (
      <section>
        <h2 className="d-h2">Sensors</h2>
        <p className="d-empty">
          No sensors yet. Pair your gateway with the code in <Link href="/dashboard/settings">Settings</Link>, then
          switch a sensor on. It adds itself.
        </p>
      </section>
    );
  }

  return (
    <section>
      <div className="d-head">
        <h2 className="d-h2">Sensors</h2>
        <Link href="/dashboard/charts">See charts</Link>
      </div>
      <ul className="d-sensors">
        {sensors.map((s) => <SensorRow key={s.id} sensor={s} now={now} />)}
      </ul>
    </section>
  );
}

function SensorRow({ sensor: s, now }: { sensor: SensorItem; now: number }) {
  const online = !!s.created_at && now - new Date(s.created_at).getTime() < OFFLINE_AFTER_MS;
  const zone = s.moisture == null ? null : zoneOf(s.moisture);

  return (
    <li className={online ? "" : "is-offline"}>
      <div className="d-sensor-name">
        <h3>{sensorName(s)}</h3>
        <p>
          {!s.created_at ? "No readings yet" : online ? `Updated ${timeAgo(s.created_at, now)}` : `Offline, last seen ${timeAgo(s.created_at, now)}`}
          {s.name === "New sensor" && <> · <Link href="/dashboard/settings#sensors">Give it a name</Link></>}
        </p>
      </div>

      <div className="d-sensor-value">
        <span className="d-num">{s.moisture == null ? "No data" : `${s.moisture}%`}</span>
        {zone && online && <span className={`d-zone d-zone-${zone}`}>{ZONE_LABEL[zone]}</span>}
        {zone && !online && <span className="d-zone">Old reading</span>}
      </div>

      <div
        className="d-meter"
        role="img"
        aria-label={s.moisture == null ? "No reading" : `${s.moisture} percent. Below 30 is dry, above 70 is wet.`}
      >
        <i style={{ left: "30%" }} /><i style={{ left: "70%" }} />
        {s.moisture != null && <b className={online && zone ? `is-${zone}` : ""} style={{ left: `${s.moisture}%` }} />}
      </div>

      {s.day.length > 3 && <Spark points={s.day} />}
    </li>
  );
}

/** Last 24 hours on a fixed 0 to 100 scale, so rows can be compared. */
function Spark({ points }: { points: { t: number; m: number }[] }) {
  const end = points[points.length - 1].t;
  const start = end - 86_400_000;
  const d = points
    .map((p, i) => {
      const gap = i > 0 && p.t - points[i - 1].t > 90 * 60_000;
      return `${i === 0 || gap ? "M" : "L"}${(((p.t - start) / 86_400_000) * 300).toFixed(1)} ${(44 - p.m * 0.4).toFixed(1)}`;
    })
    .join("");
  const lo = Math.min(...points.map((p) => p.m));
  const hi = Math.max(...points.map((p) => p.m));
  return (
    <figure className="d-spark">
      <svg viewBox="0 0 300 48" preserveAspectRatio="none" aria-hidden="true">
        <path d={d} vectorEffect="non-scaling-stroke" />
      </svg>
      <figcaption>Last 24 hours, {lo === hi ? `steady at ${lo}%` : `between ${lo}% and ${hi}%`}</figcaption>
    </figure>
  );
}
