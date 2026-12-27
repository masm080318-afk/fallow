"use client";

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { axisTime, fullTime, timeTicks, type Range } from "./time";

export default function TemperatureChart({ data, range, domain }: { data: { t: number; temp: number }[]; range: Range; domain: [number, number] }) {
  const temps = data.map((d) => d.temp);
  const lo = Math.floor(Math.min(...temps) / 10) * 10;
  const hi = Math.ceil(Math.max(...temps) / 10) * 10;
  const step = hi - lo > 50 ? 20 : 10;
  const ticks = Array.from({ length: Math.floor((hi - lo) / step) + 1 }, (_, i) => lo + i * step);

  return (
    <section className="d-chart">
      <div className="d-head">
        <h2 className="d-h2">Outdoor temperature</h2>
        <p className="d-chart-now">From the weather service, at your farm&apos;s location</p>
      </div>
      <div className="d-chart-box d-chart-short">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
            <CartesianGrid stroke="#e4e8e2" vertical={false} />
            <XAxis dataKey="t" type="number" scale="time" domain={domain} ticks={timeTicks(domain, range)} tickFormatter={(t) => axisTime(t, range)} stroke="#aab5ab" tick={{ fill: "#4c584f", fontSize: 13 }} tickLine={false} minTickGap={24} />
            <YAxis domain={[lo, hi]} ticks={ticks} tickFormatter={(v) => `${Math.round(v)}°`} axisLine={false} tick={{ fill: "#4c584f", fontSize: 13 }} tickLine={false} />
            <Tooltip
              cursor={{ stroke: "#4c584f", strokeWidth: 1 }}
              contentStyle={{ background: "#fff", border: "1px solid #c6cec5", borderRadius: 4, fontSize: 14, color: "#16211a" }}
              itemStyle={{ color: "#16211a" }}
              labelFormatter={(t) => fullTime(Number(t))}
              formatter={(v) => [`${Math.round(Number(v))}°F`, "Outdoor"]}
            />
            <Line type="monotone" dataKey="temp" stroke="#2f5a94" strokeWidth={2} dot={false} activeDot={{ r: 5, stroke: "#fff", strokeWidth: 2 }} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
