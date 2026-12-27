"use client";

import { useRef, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { Camera as NativeCamera, CameraResultType, CameraSource } from "@capacitor/camera";
import type { Diagnosis } from "@/types";

export default function AIDiagnosisCard({
  diagnosis: initialDiagnosis,
  farmId,
}: {
  diagnosis: Diagnosis | null;
  farmId: string;
}) {
  const [diagnosis, setDiagnosis] = useState<Diagnosis | null>(initialDiagnosis);
  const [loading, setLoading] = useState(false);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [requestLoading, setRequestLoading] = useState(false);
  const [requestMsg, setRequestMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const runDiagnosis = async () => {
    setLoading(true); setError(null);
    try {
      const res = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ farm_id: farmId }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Diagnosis failed");
      setDiagnosis(json);
    } catch (e) { setError(e instanceof Error ? e.message : "Something went wrong"); }
    setLoading(false);
  };

  const runPhotoDiagnosisBase64 = async (base64: string) => {
    setPhotoLoading(true); setError(null);
    try {
      const res = await fetch("/api/camera-ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ farm_id: farmId, image: base64 }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Photo diagnosis failed");
      setDiagnosis(json);
    } catch (e) { setError(e instanceof Error ? e.message : "Something went wrong"); }
    setPhotoLoading(false);
  };

  const runPhotoDiagnosis = async (file: File) => {
    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve((reader.result as string).split(",")[1]);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    await runPhotoDiagnosisBase64(base64);
  };

  const handlePhotoButtonClick = async () => {
    if (!Capacitor.isNativePlatform()) {
      fileRef.current?.click();
      return;
    }
    // Native platform: use the real camera/photo-library picker instead of
    // the HTML file input, for a genuinely native capture experience.
    try {
      const photo = await NativeCamera.getPhoto({
        resultType: CameraResultType.Base64,
        source: CameraSource.Prompt,
        quality: 80,
        allowEditing: false,
      });
      if (photo.base64String) await runPhotoDiagnosisBase64(photo.base64String);
    } catch (e) {
      // User cancelling the picker throws — not a real error, ignore it.
      const msg = e instanceof Error ? e.message : String(e);
      if (!/cancel/i.test(msg)) setError("Couldn't open the camera.");
    }
  };

  const requestLivePhoto = async () => {
    setRequestLoading(true); setError(null); setRequestMsg(null);
    try {
      const res = await fetch("/api/camera-command", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ farm_id: farmId }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed");
      setRequestMsg("Photo requested. The camera will take it within 30 seconds.");
      setTimeout(() => setRequestMsg(null), 15000);
    } catch (e) { setError(e instanceof Error ? e.message : "Something went wrong"); }
    setRequestLoading(false);
  };

  const busy = loading || photoLoading || requestLoading;
  const days = diagnosis?.days_until_irrigation ?? null;
  const bestTime = diagnosis?.best_watering_window ?? null;
  const tone = diagnosis?.status === "Water Now" ? "dry" : diagnosis?.status === "Water Soon" ? "soon" : "good";

  return (
    <section className="d-health">
      <h2 className="d-h2">Plant health</h2>

      {diagnosis ? (
        <>
          <p className={`d-verdict d-zone-${tone}`}>{diagnosis.status === "Healthy" ? "Looks healthy" : diagnosis.status === "Water Now" ? "Water now" : "Water soon"}</p>
          <p>{diagnosis.explanation}</p>
          {(days !== null || bestTime) && (
            <dl className="d-pairs">
              {days !== null && <div><dt>Next watering</dt><dd>{days === 0 ? "Today" : `In ${days} ${days === 1 ? "day" : "days"}`}</dd></div>}
              {bestTime && <div><dt>Best time</dt><dd>{bestTime}</dd></div>}
            </dl>
          )}
          <p className="d-fine">
            AI estimate from {new Date(diagnosis.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })},
            {" "}{diagnosis.confidence.toLowerCase()} confidence. A starting point, not a diagnosis.
          </p>
        </>
      ) : (
        <p>
          Have AI look over your recent readings, or take a photo of a plant that looks off. You&apos;ll get a plain
          explanation of what might be going on and when to water next.
        </p>
      )}

      {error && <p className="d-msg d-msg-bad" role="alert">{error}</p>}
      {requestMsg && <p className="d-msg" role="status">{requestMsg}</p>}

      <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) runPhotoDiagnosis(f); e.target.value = ""; }} />

      <div className="d-buttons">
        <button onClick={handlePhotoButtonClick} disabled={busy} className="btn-primary">
          {photoLoading ? "Looking at your photo…" : "Check a photo"}
        </button>
        <button onClick={runDiagnosis} disabled={busy} className="btn-secondary">
          {loading ? "Checking readings…" : "Check my readings"}
        </button>
      </div>
      <button onClick={requestLivePhoto} disabled={busy} className="d-textbtn">
        {requestLoading ? "Requesting…" : "Take a photo with the field camera"}
      </button>
    </section>
  );
}
