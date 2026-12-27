"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { SensorItem } from "./SensorPanel";
import { fahrenheit, inches, mph, needsWater, sensorName, STALE_AFTER_MS, timeAgo } from "@/lib/dashboard/format";

interface ETReading {
  et0_mm: number;
  etc_mm: number;
  kc: number;
  temp_max_c: number;
  temp_min_c: number;
  humidity_pct: number;
  wind_speed_ms: number;
  solar_radiation: number;
  precipitation_mm: number;
}

interface Copy { title: string; body: React.ReactNode; soil: "dry" | "wet" }

/** The one answer a farmer opens the app for, and the numbers behind it. */
export default function TodayCall({ sensors, now }: { sensors: SensorItem[]; now: number }) {
  const [data, setData] = useState<ETReading | null>(null);
  const [problem, setProblem] = useState<"location" | "unavailable" | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/et");
        const json = await res.json();
        if (res.ok) { setData(json); setProblem(null); }
        else setProblem(String(json.error ?? "").toLowerCase().includes("location") ? "location" : "unavailable");
      } catch {
        setProblem("unavailable");
      }
    };
    load();
    const id = setInterval(load, 30 * 60_000);
    return () => clearInterval(id);
  }, []);

  const copy = getCopy({ data, problem, sensors, now });

  return (
    <section className="d-call" aria-live="polite">
      <Image
        key={copy.soil}
        src={`/site/scene/soil-${copy.soil}.webp`}
        alt=""
        fill
        priority
        sizes="100vw"
        className="d-call-soil"
      />
      <div className="d-wrap d-call-in">
        <div className="d-call-copy">
          <h1>{copy.title}</h1>
          <p>{copy.body}</p>
        </div>

        {data && (
          <dl className="d-facts">
            <div><dt>Crop will use</dt><dd>{inches(data.etc_mm)}</dd></div>
            <div><dt>Rain today</dt><dd>{inches(data.precipitation_mm)}</dd></div>
            <div><dt>High and low</dt><dd>{fahrenheit(data.temp_max_c)}° / {fahrenheit(data.temp_min_c)}°</dd></div>
            <div><dt>Humidity</dt><dd>{Math.round(data.humidity_pct)}%</dd></div>
          </dl>
        )}

        {data && (
          <details className="d-math">
            <summary>How this is worked out</summary>
            <p>
              Today&apos;s weather at your farm ({mph(data.wind_speed_ms)} mph wind, {data.solar_radiation} MJ/m² of sun)
              would pull {inches(data.et0_mm)} of water out of a grass field. Your crop uses {data.kc} times that, so
              it needs about {inches(data.etc_mm)}. The app takes off any rain, then checks the result against each
              sensor that has reported in the last three hours. It uses FAO-56, a published standard. Your sensors aren&apos;t calibrated to your soil yet,
              so use this as a guide and check the field too.
            </p>
          </details>
        )}
      </div>
    </section>
  );
}

type Reported = SensorItem & { moisture: number; created_at: string };

const list = (names: string[]) =>
  names.length < 3 ? names.join(" and ") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

function getCopy({ data, problem, sensors, now }: {
  data: ETReading | null;
  problem: "location" | "unavailable" | null;
  sensors: SensorItem[];
  now: number;
}): Copy {
  const reported = sensors.filter((s): s is Reported => s.moisture != null && s.created_at != null);
  if (reported.length === 0) {
    return {
      soil: "dry",
      title: "Waiting for your first reading",
      body: <>Once your gateway is paired, sensors show up within 15 minutes of being switched on. <Link href="/dashboard/settings">See your pairing code</Link></>,
    };
  }

  const fresh = reported
    .filter((s) => now - new Date(s.created_at).getTime() <= STALE_AFTER_MS)
    .sort((a, b) => a.moisture - b.moisture);
  if (fresh.length === 0) {
    const last = reported.reduce((a, b) => (a.created_at > b.created_at ? a : b));
    const date = new Date(last.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric" });
    return {
      soil: "dry",
      title: "No fresh reading, so no call today",
      body: <>Your last reading came in {timeAgo(last.created_at, now)}, on {date}. Check that the gateway has power and Wi-Fi, then that the sensor is in range. <Link href="/dashboard/help">Troubleshooting steps</Link></>,
    };
  }

  const driest = fresh[0];
  const soil = driest.moisture < 50 ? "dry" : "wet";
  const lowest = fresh.length === 1
    ? `${sensorName(driest)} is at ${driest.moisture}%`
    : `Your driest spot is ${sensorName(driest)}, at ${driest.moisture}%`;

  if (problem === "location") {
    return { soil, title: lowest, body: <>Add your farm&apos;s location and the app can check the weather and tell you whether to water. <Link href="/dashboard/settings">Add location</Link></> };
  }
  if (problem) return { soil, title: lowest, body: "The weather part of the watering call isn't available right now. Your readings below are still live." };
  if (!data) return { soil, title: "Checking today's weather", body: `${lowest}.` };

  const net = Math.max(0, data.etc_mm - data.precipitation_mm);
  const thirsty = fresh.filter((s) => needsWater(s.moisture, net));
  const rest = fresh.filter((s) => !needsWater(s.moisture, net));
  const missing = reported.length - fresh.length;
  const quiet = missing > 0 ? ` ${missing === 1 ? "One sensor is" : `${missing} sensors are`} offline and not counted.` : "";

  if (thirsty.length > 0) {
    const where = fresh.length === 1 ? "" : rest.length === 0 ? " everywhere" : thirsty.length < 3 ? ` ${list(thirsty.map(sensorName))}` : ` ${thirsty.length} spots`;
    const amount = net > 0 ? `, about ${inches(net)}` : "";
    const readings = list(thirsty.slice(0, 3).map((s) => `${sensorName(s)} is at ${s.moisture}%`));
    return {
      soil: "dry",
      title: `Water${where} today${amount}`,
      body: `${readings}.${rest.length > 0 ? ` ${list(rest.slice(0, 3).map(sensorName))} can wait.` : ""}${quiet}`,
    };
  }
  return {
    soil: "wet",
    title: "No watering needed today",
    body: `${lowest}. ${driest.moisture >= 50 ? "That's enough to get through today." : "That's on the lower side, but today's weather isn't pulling much water out."}${quiet}`,
  };
}
