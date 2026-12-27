"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getClientActiveFarm } from "@/lib/supabase/activeFarm";
import type { Farm, SensorNode } from "@/types";
import Switch from "@/components/dashboard/Switch";
import { CROP_TYPES } from "@/lib/et/crop-coefficients";

export default function SettingsPage() {
  const router = useRouter();
  const [farm, setFarm] = useState<Farm | null>(null);
  const [nodes, setNodes] = useState<SensorNode[]>([]);
  const [newNodeId, setNewNodeId] = useState("");
  const [newNodeName, setNewNodeName] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [nodeError, setNodeError] = useState<string | null>(null);
  const [copiedFarmId, setCopiedFarmId] = useState(false);

  // Share link state
  const [shareLink, setShareLink] = useState<string | null>(null);
  const [shareLoading, setShareLoading] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  // Delete account state
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Gateway pairing + sensor rename + advanced section
  const [pairCode, setPairCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  // Owner vs shared viewer — viewers can see settings but not change them.
  const [isOwner, setIsOwner] = useState(true);

  const load = async () => {
    const supabase = createClient();
    // Resolve the active farm — owned OR shared via an invite link.
    const active = await getClientActiveFarm();
    if (!active) return;
    setFarm(active.farm);
    setIsOwner(active.isOwner);

    const { data: nodesRow } = await supabase
      .from("sensor_nodes").select("*").eq("farm_id", active.farm.id).order("created_at");
    setNodes((nodesRow ?? []) as SensorNode[]);

    // Pairing code is an owner-only concept (server route is owner-scoped).
    if (active.isOwner) {
      try {
        const res = await fetch("/api/farm/pairing-code");
        const json = await res.json();
        if (res.ok && json.code) setPairCode(json.code);
      } catch { /* non-fatal */ }
    }
  };

  useEffect(() => { load(); }, []);

  const copyCode = () => {
    if (!pairCode) return;
    navigator.clipboard.writeText(pairCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1500);
  };

  const renameNode = async (id: string) => {
    if (!editName.trim()) { setEditingId(null); return; }
    const res = await fetch("/api/nodes", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, name: editName.trim() }),
    });
    if (res.ok) {
      setNodes((n) => n.map((x) => (x.id === id ? { ...x, name: editName.trim() } : x)));
    }
    setEditingId(null);
  };

  const save = async () => {
    if (!farm) return;
    setSaving(true); setSavedMsg(null);
    const supabase = createClient();
    const { error } = await supabase.from("farms").update({
      name: farm.name,
      phone: farm.phone,
      alert_threshold: farm.alert_threshold,
      alert_frequency_hours: farm.alert_frequency_hours,
      latitude: farm.latitude ?? null,
      longitude: farm.longitude ?? null,
      elevation: farm.elevation ?? null,
      crop_type: farm.crop_type ?? "garden",
      frost_alerts_enabled: farm.frost_alerts_enabled ?? false,
    }).eq("id", farm.id);
    setSaving(false);
    setSavedMsg(error ? error.message : "Saved");
    setTimeout(() => setSavedMsg(null), 2500);
  };

  const addNode = async () => {
    if (!farm || !newNodeId.trim()) return;
    setNodeError(null);
    const res = await fetch("/api/nodes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ node_id: newNodeId.trim(), name: newNodeName.trim() || "Sensor" }),
    });
    const json = await res.json();
    if (!res.ok) { setNodeError(json.error ?? "Failed to add sensor"); return; }
    setNodes((n) => [...n, json as SensorNode]);
    setNewNodeId(""); setNewNodeName("");
  };

  const removeNode = async (id: string) => {
    await fetch("/api/nodes", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setNodes((n) => n.filter((x) => x.id !== id));
  };

  const generateShareLink = async () => {
    setShareLoading(true);
    const res = await fetch("/api/farm/invite");
    const json = await res.json();
    if (json.token) {
      setShareLink(`${window.location.origin}/join/${json.token}`);
    }
    setShareLoading(false);
  };

  const revokeShareLink = async () => {
    await fetch("/api/farm/invite", { method: "DELETE" });
    setShareLink(null);
  };

  const copyShare = () => {
    if (!shareLink) return;
    navigator.clipboard.writeText(shareLink);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 1500);
  };

  const deleteAccount = async () => {
    setDeleting(true);
    const res = await fetch("/api/account/delete", { method: "DELETE" });
    if (res.ok) {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.replace("/");
    } else {
      const json = await res.json();
      alert("Error: " + (json.error ?? "Failed to delete account"));
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  if (!farm)
    return (
      <main className="d-wrap d-page"><div className="skeleton" style={{ height: 320 }} /></main>
    );

  const fillLocation = () => {
    navigator.geolocation?.getCurrentPosition((pos) => setFarm({
      ...farm,
      latitude: Math.round(pos.coords.latitude * 10000) / 10000,
      longitude: Math.round(pos.coords.longitude * 10000) / 10000,
    }));
  };

  return (
    <main className="d-wrap d-page">
      <div className="d-pagehead">
        <h1>Settings</h1>
        {!isOwner && <p>You&apos;re viewing a farm someone shared with you. You can see everything, but only the owner can change settings.</p>}
      </div>

      <section className="d-setting">
        <div>
          <h2 className="d-h2">Your farm</h2>
          <p>The app uses your location for local weather and your crop to work out how much water it needs.</p>
        </div>
        <div className="d-fields">
          <label>Farm name
            <input value={farm.name} onChange={(e) => setFarm({ ...farm, name: e.target.value })} />
          </label>
          <label>What you grow
            <select value={farm.crop_type ?? "garden"} onChange={(e) => setFarm({ ...farm, crop_type: e.target.value })}>
              {CROP_TYPES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </label>
          <div className="d-pair">
            <label>Latitude
              <input type="number" step="0.0001" placeholder="38.6779" value={farm.latitude ?? ""}
                onChange={(e) => setFarm({ ...farm, latitude: e.target.value ? Number(e.target.value) : null })} />
            </label>
            <label>Longitude
              <input type="number" step="0.0001" placeholder="-121.1761" value={farm.longitude ?? ""}
                onChange={(e) => setFarm({ ...farm, longitude: e.target.value ? Number(e.target.value) : null })} />
            </label>
          </div>
          <button type="button" className="btn-secondary" onClick={fillLocation}>Use my current location</button>
          <label>Elevation in meters (optional)
            <input type="number" placeholder="70" value={farm.elevation ?? ""}
              onChange={(e) => setFarm({ ...farm, elevation: e.target.value ? Number(e.target.value) : null })} />
          </label>
        </div>
      </section>

      <section className="d-setting">
        <div>
          <h2 className="d-h2">Text alerts</h2>
          <p>We text you when a reading drops below your level. 30% is a sensible place to start for most crops.</p>
        </div>
        <div className="d-fields">
          <label>Mobile number
            <input value={farm.phone ?? ""} onChange={(e) => setFarm({ ...farm, phone: e.target.value })} placeholder="+1 555 123 4567" type="tel" />
          </label>
          <label>
            <span className="d-row">Text me below <strong>{farm.alert_threshold}%</strong></span>
            <input type="range" min={10} max={70} value={farm.alert_threshold}
              onChange={(e) => setFarm({ ...farm, alert_threshold: Number(e.target.value) })} />
          </label>
          <label>
            <span className="d-row">Wait between texts <strong>{farm.alert_frequency_hours} {farm.alert_frequency_hours === 1 ? "hour" : "hours"}</strong></span>
            <input type="range" min={1} max={24} value={farm.alert_frequency_hours}
              onChange={(e) => setFarm({ ...farm, alert_frequency_hours: Number(e.target.value) })} />
          </label>
          <div className="d-row">
            <span>Frost warnings<small>A text when it drops below 35°F outside</small></span>
            <Switch on={!!farm.frost_alerts_enabled} label="Frost warnings"
              onChange={() => setFarm({ ...farm, frost_alerts_enabled: !farm.frost_alerts_enabled })} />
          </div>
        </div>
      </section>

      {isOwner && (
        <div className="d-save">
          <button onClick={save} disabled={saving} className="btn-primary">{saving ? "Saving…" : "Save changes"}</button>
          {savedMsg && <p className={`d-msg${savedMsg === "Saved" ? "" : " d-msg-bad"}`} role="status">{savedMsg}</p>}
        </div>
      )}

      {isOwner && (
        <section className="d-setting">
          <div>
            <h2 className="d-h2">Gateway pairing</h2>
            <p>This code links your gateway to this farm. You only type it once.</p>
          </div>
          <div className="d-fields">
            <div className="d-code">
              <span>{pairCode ?? "Loading"}</span>
              {pairCode && <button onClick={copyCode} className="btn-secondary">{copiedCode ? "Copied" : "Copy"}</button>}
            </div>
            <ol className="d-steps">
              <li>Plug the gateway in near your Wi-Fi router.</li>
              <li>On your phone, join the Wi-Fi network called Soilify-Setup. A page opens by itself.</li>
              <li>Pick your own Wi-Fi, type its password, and enter this code.</li>
            </ol>
          </div>
        </section>
      )}

      <section className="d-setting" id="sensors">
        <div>
          <h2 className="d-h2">Sensors</h2>
          <p>Name each one after the spot it&apos;s in, so alerts and charts make sense at a glance.</p>
        </div>
        <div className="d-fields">
          {nodes.length === 0 ? (
            <p className="d-empty">No sensors yet. Once the gateway is paired, they show up here within 15 minutes of being switched on.</p>
          ) : (
            <ul className="d-list">
              {nodes.map((n) => (
                <li key={n.id}>
                  {editingId === n.id ? (
                    <form className="d-rename" onSubmit={(e) => { e.preventDefault(); renameNode(n.id); }}>
                      <input value={editName} onChange={(e) => setEditName(e.target.value)} autoFocus aria-label="Sensor name" placeholder="North field" />
                      <button type="submit" className="btn-primary">Save</button>
                    </form>
                  ) : removingId === n.id ? (
                    <>
                      <span>Remove {n.name}?<small>It comes back on its own if it&apos;s still switched on.</small></span>
                      <span className="d-actions">
                        <button className="d-textbtn" onClick={() => setRemovingId(null)}>Keep</button>
                        <button className="d-textbtn d-bad" onClick={() => { setRemovingId(null); removeNode(n.id); }}>Remove</button>
                      </span>
                    </>
                  ) : (
                    <>
                      <span>{n.name}<small>{n.node_id}</small></span>
                      {isOwner && (
                        <span className="d-actions">
                          <button className="d-textbtn" onClick={() => { setEditingId(n.id); setEditName(n.name === "New sensor" ? "" : n.name); }}>
                            {n.name === "New sensor" ? "Give it a name" : "Rename"}
                          </button>
                          <button className="d-textbtn" onClick={() => setRemovingId(n.id)}>Remove</button>
                        </span>
                      )}
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}

          <details className="d-more" open={showAdvanced} onToggle={(e) => setShowAdvanced(e.currentTarget.open)}>
            <summary>Manual setup for older sensors</summary>
            <div className="d-fields">
              <p className="d-fine">Only needed for sensors that connect over Wi-Fi without a gateway.</p>
              <div className="d-id"><span>Farm ID<small>{farm.id}</small></span>
                <button className="d-textbtn" onClick={() => { navigator.clipboard.writeText(farm.id); setCopiedFarmId(true); setTimeout(() => setCopiedFarmId(false), 1500); }}>
                  {copiedFarmId ? "Copied" : "Copy"}
                </button>
              </div>
              {nodes.map((n) => (
                <div className="d-id" key={n.id}><span>{n.name} device ID<small>{n.id}</small></span>
                  <button className="d-textbtn" onClick={() => navigator.clipboard.writeText(n.id)}>Copy</button>
                </div>
              ))}
              <label>Node ID from your sketch<input value={newNodeId} onChange={(e) => setNewNodeId(e.target.value)} /></label>
              <label>Name<input value={newNodeName} onChange={(e) => setNewNodeName(e.target.value)} placeholder="South field" /></label>
              <button onClick={addNode} disabled={!newNodeId.trim()} className="btn-secondary">Add sensor</button>
              {nodeError && <p className="d-msg d-msg-bad" role="alert">{nodeError}</p>}
            </div>
          </details>
        </div>
      </section>

      {isOwner && (
        <section className="d-setting">
          <div>
            <h2 className="d-h2">Share this farm</h2>
            <p>Send a link to family or someone who works with you. They can see everything but can&apos;t change it.</p>
          </div>
          <div className="d-fields">
            {!shareLink ? (
              <button onClick={generateShareLink} disabled={shareLoading} className="btn-secondary">{shareLoading ? "Making a link…" : "Get a share link"}</button>
            ) : (
              <>
                <div className="d-id"><span><small>{shareLink}</small></span>
                  <button className="d-textbtn" onClick={copyShare}>{copiedShare ? "Copied" : "Copy"}</button>
                </div>
                <p className="d-fine">Anyone with this link can view your farm.</p>
                <button onClick={revokeShareLink} className="d-textbtn d-bad">Turn this link off</button>
              </>
            )}
          </div>
        </section>
      )}

      <section className="d-setting">
        <div>
          <h2 className="d-h2">Delete account</h2>
          <p>This permanently deletes your account, your farm and every reading. It can&apos;t be undone.</p>
        </div>
        <div className="d-fields">
          {!confirmDelete ? (
            <button onClick={() => setConfirmDelete(true)} className="btn-danger">Delete account</button>
          ) : (
            <div className="d-buttons">
              <button onClick={deleteAccount} disabled={deleting} className="btn-danger">{deleting ? "Deleting…" : "Yes, delete everything"}</button>
              <button onClick={() => setConfirmDelete(false)} className="btn-secondary">Keep my account</button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
