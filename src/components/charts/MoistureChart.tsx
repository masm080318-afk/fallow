"use client";

import { Area, CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { axisTime, fullTime, timeTicks, type Range } from "./time";

export interface MoisturePoint {
  t: number;
  /** null leaves a gap where the sensor was offline */
  moisture: number | null;
  prev?: number | null;
}

/** One sensor per chart, all on the same 0 to 100 scale, so they compare by eye. */
export default function MoistureChart({ name, data, threshold, range, domain, comparing }: {
  name: string;
  data: MoisturePoint[];
  threshold: number;
  range: Range;
  domain: [number, number];
  comparing: boolean;
}) {
  const values = data.map((d) => d.moisture).filter((m): m is number => m != null);
  const latest = values[values.length - 1];

  return (
    <section className="d-chart">
      <div className="d-head">
        <h2 className="d-h2">{name}</h2>
        <p className="d-chart-now">Latest <strong>{latest}%</strong>, range {Math.min(...values)}% to {Math.max(...values)}%</p>
      </div>
      <div className="d-chart-box">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
            <CartesianGrid stroke="#e4e8e2" vertical={false} />
            <XAxis dataKey="t" type="number" scale="time" domain={domain} ticks={timeTicks(domain, range)} tickFormatter={(t) => axisTime(t, range)} stroke="#aab5ab" tick={{ fill: "#4c584f", fontSize: 13 }} tickLine={false} minTickGap={24} />
            <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tickFormatter={(v) => `${v}%`} axisLine={false} tick={{ fill: "#4c584f", fontSize: 13 }} tickLine={false} />
            <Tooltip
              cursor={{ stroke: "#4c584f", strokeWidth: 1 }}
              contentStyle={{ background: "#fff", border: "1px solid #c6cec5", borderRadius: 4, fontSize: 14, color: "#16211a" }}
              itemStyle={{ color: "#16211a" }}
              labelFormatter={(t) => fullTime(Number(t))}
              formatter={(v, key) => [v == null ? "No reading" : `${v}%`, key === "moisture" ? "Moisture" : "Period before"]}
            />
            <ReferenceLine y={threshold} stroke="#a8442a" strokeDasharray="4 4" />
            <Area type="linear" dataKey="moisture" stroke="#2e6b1f" strokeWidth={2} fill="#2e6b1f" fillOpacity={0.09} dot={false} activeDot={{ r: 5, stroke: "#fff", strokeWidth: 2 }} isAnimationActive={false} />
            {comparing && <Line type="linear" dataKey="prev" stroke="#6d786f" strokeWidth={1.5} strokeDasharray="2 4" dot={false} isAnimationActive={false} />}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
