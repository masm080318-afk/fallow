"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { getClientActiveFarm } from "@/lib/supabase/activeFarm";
import type { AlertLog, Farm } from "@/types";
import Link from "next/link";
import Switch from "@/components/dashboard/Switch";

export default function AlertsPage() {
  const [farm, setFarm] = useState<Farm | null>(null);
  const [alerts, setAlerts] = useState<AlertLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [testing, setTesting] = useState(false);
  const [testMsg, setTestMsg] = useState<{ text: string; ok: boolean } | null>(null);

  const load = async () => {
    const supabase = createClient();
    const result = await getClientActiveFarm();
    if (!result) { setLoading(false); return; }
    setFarm(result.farm);

    const { data: alertsRow } = await supabase
      .from("alerts_log")
      .select("*")
      .eq("farm_id", result.farm.id)
      .order("sent_at", { ascending: false })
      .limit(50);

    setAlerts((alertsRow ?? []) as AlertLog[]);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const toggleEnabled = async () => {
    if (!farm) return;
    const supabase = createClient();
    const next = !farm.alerts_enabled;
    setFarm({ ...farm, alerts_enabled: next });
    await supabase.from("farms").update({ alerts_enabled: next }).eq("id", farm.id);
  };

  const sendTest = async () => {
    setTesting(true);
    setTestMsg(null);
    try {
      const res = await fetch("/api/alert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ test: true }),
      });
      const json = await res.json();
      if (res.ok) {
        setTestMsg({ text: "Test text sent. Check your phone.", ok: true });
        load();
      } else {
        setTestMsg({ text: json.error ?? "Failed to send.", ok: false });
      }
    } catch {
      setTestMsg({ text: "Network error.", ok: false });
    }
    setTesting(false);
  };

  return (
    <main className="d-wrap d-page">
      <div className="d-pagehead">
        <h1>Alerts</h1>
        <p>You get a text when a reading drops below the level you picked, so you don&apos;t have to remember to check.</p>
      </div>

      <div className="d-cols">
        <section>
          <h2 className="d-h2">History</h2>
          {loading ? (
            <div className="skeleton" style={{ height: 240, marginTop: 20 }} />
          ) : alerts.length === 0 ? (
            <p className="d-empty">No alerts yet. When a sensor drops below your level, it shows up here.</p>
          ) : (
            <table className="d-table">
              <thead><tr><th scope="col">When</th><th scope="col">What happened</th><th scope="col">Reading</th></tr></thead>
              <tbody>
                {alerts.map((a) => (
                  <tr key={a.id}>
                    <td>{new Date(a.sent_at).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</td>
                    <td>{a.alert_type === "low_moisture" ? "Soil got dry" : a.alert_type === "frost" ? "Frost warning" : a.alert_type}</td>
                    <td>{a.moisture_at_alert !== null ? `${a.moisture_at_alert}%` : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {alerts.length === 50 && <p className="d-fine">Showing the 50 most recent.</p>}
        </section>

        <section className="d-side">
          <div className="d-row">
            <h2 className="d-h2">Text alerts</h2>
            <Switch on={!!farm?.alerts_enabled} onChange={toggleEnabled} label="Text alerts" disabled={!farm} />
          </div>
          <dl className="d-pairs">
            <div><dt>Sent to</dt><dd>{farm?.phone || "No number yet"}</dd></div>
            <div><dt>Below</dt><dd>{farm?.alert_threshold ?? 30}%</dd></div>
            <div><dt>At most</dt><dd>Every {farm?.alert_frequency_hours ?? 6} hours</dd></div>
          </dl>
          <div className="d-buttons">
            <button onClick={sendTest} disabled={testing || !farm?.phone} className="btn-primary">
              {testing ? "Sending…" : "Send a test text"}
            </button>
            <Link href="/dashboard/settings" className="btn-secondary">Change these</Link>
          </div>
          {testMsg && <p className={`d-msg${testMsg.ok ? "" : " d-msg-bad"}`} role="status">{testMsg.text}</p>}
        </section>
      </div>
    </main>
  );
}
