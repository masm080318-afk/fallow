"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { getClientActiveFarm } from "@/lib/supabase/activeFarm";
import MoistureChart, { type MoisturePoint } from "@/components/charts/MoistureChart";
import TemperatureChart from "@/components/charts/TemperatureChart";
import type { Range } from "@/components/charts/time";
import { sensorName } from "@/lib/dashboard/format";
import type { Farm, SensorNode } from "@/types";

interface Row { node_id: string; moisture_percent: number; created_at: string }

const HOUR = 3_600_000;
// bucket: how much time each plotted point covers, which keeps long ranges readable
const RANGES: { key: Range; label: string; ms: number; bucket: number }[] = [
  { key: "24h", label: "Day", ms: 24 * HOUR, bucket: 15 * 60_000 },
  { key: "7d", label: "Week", ms: 7 * 24 * HOUR, bucket: HOUR },
  { key: "30d", label: "Month", ms: 30 * 24 * HOUR, bucket: 4 * HOUR },
];

/** Supabase returns at most 1,000 rows per request, so longer ranges need several. */
async function fetchReadings(farmId: string, from: number, to: number): Promise<Row[]> {
  const supabase = createClient();
  const rows: Row[] = [];
  for (let page = 0; page < 20; page++) {
    const { data, error } = await supabase
      .from("readings").select("node_id, moisture_percent, created_at").eq("farm_id", farmId)
      .gte("created_at", new Date(from).toISOString()).lt("created_at", new Date(to).toISOString())
      .order("created_at", { ascending: true }).range(page * 1000, page * 1000 + 999);
    if (error) throw error;
    rows.push(...((data ?? []) as Row[]));
    if (!data || data.length < 1000) break;
  }
  return rows;
}

/** Average readings into even time buckets for each sensor. */
function bucketBySensor(rows: Row[], size: number, shift = 0) {
  const sums = new Map<string, Map<number, [number, number]>>();
  for (const r of rows) {
    const t = Math.floor((new Date(r.created_at).getTime() + shift) / size) * size;
    const mine = sums.get(r.node_id) ?? new Map<number, [number, number]>();
    const [sum, n] = mine.get(t) ?? [0, 0];
    mine.set(t, [sum + r.moisture_percent, n + 1]);
    sums.set(r.node_id, mine);
  }
  return new Map([...sums].map(([id, m]) => [id, new Map([...m].map(([t, [sum, n]]) => [t, Math.round(sum / n)]))]));
}

export default function ChartsPage() {
  const [range, setRange] = useState<Range>("24h");
  const [comparing, setComparing] = useState(false);
  const [farm, setFarm] = useState<Farm | null>(null);
  const [nodes, setNodes] = useState<SensorNode[]>([]);
  const [loaded, setLoaded] = useState<{ range: Range; end: number; rows: Row[]; before: Row[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const [outdoor, setOutdoor] = useState<{ t: number; temp: number }[]>([]);

  const def = RANGES.find((r) => r.key === range)!;

  useEffect(() => {
    (async () => {
      const active = await getClientActiveFarm();
      if (!active) { setFailed(true); return; }
      const { data } = await createClient().from("sensor_nodes").select("*").eq("farm_id", active.farm.id).order("created_at");
      setNodes((data ?? []) as SensorNode[]);
      setFarm(active.farm);
    })();
  }, []);

  const farmId = farm?.id;
  useEffect(() => {
    if (!farmId) return;
    let live = true;
    const load = async () => {
      const end = Date.now();
      try {
        const [rows, before] = await Promise.all([
          fetchReadings(farmId, end - def.ms, end),
          comparing ? fetchReadings(farmId, end - 2 * def.ms, end - def.ms) : Promise.resolve([]),
        ]);
        if (live) { setLoaded({ range: def.key, end, rows, before }); setFailed(false); }
      } catch {
        if (live) setFailed(true);
      }
    };
    load();
    const id = setInterval(load, def.key === "24h" ? 60_000 : 10 * 60_000);
    return () => { live = false; clearInterval(id); };
  }, [farmId, def, comparing]);

  useEffect(() => {
    if (farm?.latitude == null || farm?.longitude == null) return;
    const days = range === "24h" ? 1 : range === "7d" ? 7 : 30;
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${farm.latitude}&longitude=${farm.longitude}&hourly=temperature_2m&temperature_unit=fahrenheit&timeformat=unixtime&past_days=${days}&forecast_days=1`)
      .then((r) => r.json())
      .then((d) => setOutdoor(((d.hourly?.time ?? []) as number[])
        .map((t, i) => ({ t: t * 1000, temp: d.hourly.temperature_2m?.[i] as number }))
        .filter((p) => p.temp != null)))
      .catch(() => {});
  }, [farm?.latitude, farm?.longitude, range]);

  const ready = loaded?.range === range ? loaded : null;
  const domain: [number, number] = ready ? [ready.end - def.ms, ready.end] : [0, 1];

  const charts = useMemo(() => {
    if (!ready) return [];
    const current = bucketBySensor(ready.rows, def.bucket);
    const before = bucketBySensor(ready.before, def.bucket, def.ms);
    const first = Math.floor((ready.end - def.ms) / def.bucket) * def.bucket;
    return [...current].map(([id, mine]) => {
      const points: MoisturePoint[] = [];
      for (let t = first; t <= ready.end; t += def.bucket) {
        points.push({ t, moisture: mine.get(t) ?? null, prev: before.get(id)?.get(t) ?? null });
      }
      // One missed check-in isn't an outage, so carry the last value over a single empty bucket.
      for (let i = 1; i < points.length - 1; i++) {
        if (points[i].moisture == null && points[i + 1].moisture != null) points[i].moisture = points[i - 1].moisture;
      }
      const node = nodes.find((n) => n.node_id === id);
      return { id, name: sensorName(node ?? { name: "New sensor", node_id: id }), points };
    });
  }, [ready, def, nodes]);

  const temps = outdoor.filter((p) => p.t >= domain[0] && p.t <= domain[1]);

  return (
    <main className="d-wrap d-page">
      <div className="d-pagehead">
        <h1>Charts</h1>
        <p>Watch how fast each spot dries after you irrigate. That tells you how long a watering really lasts.</p>
      </div>

      <div className="d-tools">
        <div className="d-seg" role="group" aria-label="Time range">
          {RANGES.map((r) => (
            <button key={r.key} aria-pressed={range === r.key} onClick={() => setRange(r.key)}>{r.label}</button>
          ))}
        </div>
        <label className="d-check">
          <input type="checkbox" checked={comparing} onChange={(e) => setComparing(e.target.checked)} />
          Compare with the {def.label.toLowerCase()} before
        </label>
        <a href="/api/export" download className="btn-secondary">Download CSV</a>
      </div>

      {failed ? (
        <p className="d-empty">Your readings didn&apos;t load. Check your connection and refresh the page.</p>
      ) : !ready ? (
        <div className="skeleton d-chart-load" />
      ) : charts.length === 0 ? (
        <p className="d-empty">
          No readings in the last {def.label.toLowerCase()}. If your sensors should be running, check that the gateway has
          power and Wi-Fi. <Link href="/dashboard/help">Troubleshooting steps</Link>
        </p>
      ) : (
        <div className="d-charts">
          <p className="d-key">
            <span><i className="k-now" />{range === "24h" ? "Last 24 hours" : `Last ${range === "7d" ? 7 : 30} days`}</span>
            {comparing && <span><i className="k-prev" />The {def.label.toLowerCase()} before that</span>}
            <span><i className="k-alert" />You get a text below {farm?.alert_threshold ?? 30}%</span>
          </p>
          {charts.map((c) => (
            <MoistureChart key={c.id} name={c.name} data={c.points} threshold={farm?.alert_threshold ?? 30} range={range} domain={domain} comparing={comparing} />
          ))}
          {temps.length > 2 && <TemperatureChart data={temps} range={range} domain={domain} />}
        </div>
      )}

      {farm && farm.latitude == null && (
        <p className="d-fine">Add your farm&apos;s location in <Link href="/dashboard/settings">Settings</Link> to see outdoor temperature here too.</p>
      )}
    </main>
  );
}
