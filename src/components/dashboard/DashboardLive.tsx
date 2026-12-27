"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import SensorPanel, { type SensorItem } from "./SensorPanel";
import TodayCall from "./TodayCall";

interface Row { node_id: string; moisture_percent: number; created_at: string }

/** Keeps sensor readings live, and feeds both the day's call and the sensor list. */
export default function DashboardLive({ sensors: initial, farmId, serverNow, children }: {
  sensors: SensorItem[];
  farmId: string;
  serverNow: number;
  children: React.ReactNode;
}) {
  const [sensors, setSensors] = useState(initial);
  const [now, setNow] = useState(serverNow);

  useEffect(() => {
    const supabase = createClient();
    const add = (r: Row) =>
      setSensors((list) => list.map((s) => {
        if (s.node_id !== r.node_id) return s;
        if (s.created_at && new Date(r.created_at) <= new Date(s.created_at)) return s;
        const t = new Date(r.created_at).getTime();
        const day = [...s.day, { t, m: r.moisture_percent }].filter((p) => p.t > t - 86_400_000);
        return { ...s, moisture: r.moisture_percent, created_at: r.created_at, day };
      }));

    const channel = supabase
      .channel(`readings-${farmId}`)
      .on("postgres_changes",
        { event: "INSERT", schema: "public", table: "readings", filter: `farm_id=eq.${farmId}` },
        (payload) => { setNow(Date.now()); add(payload.new as Row); })
      .subscribe();

    // Polling fallback for when the live connection drops on cellular.
    const poll = setInterval(async () => {
      setNow(Date.now());
      const { data } = await supabase
        .from("readings").select("node_id, moisture_percent, created_at")
        .eq("farm_id", farmId).order("created_at", { ascending: false }).limit(20);
      ((data ?? []) as Row[]).reverse().forEach(add);
    }, 30_000);

    return () => { supabase.removeChannel(channel); clearInterval(poll); };
  }, [farmId]);

  return (
    <>
      <TodayCall sensors={sensors} now={now} />
      <div className="d-wrap d-body">
        <div className="d-cols">
          <SensorPanel sensors={sensors} now={now} />
          {children}
        </div>
      </div>
    </>
  );
}
