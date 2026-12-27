"use client";

import { useState } from "react";
import Link from "next/link";

const EMPTY = { name: "", email: "", farm_size: "", location: "", message: "" };

export default function ReserveForm() {
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (key: keyof typeof EMPTY) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm({ ...form, [key]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/preorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      setSuccess(true);
    } catch {
      setError("Your reservation didn't go through. Check your connection and try again.");
    }
    setLoading(false);
  };

  if (success) {
    return (
      <div className="s-form" role="status">
        <h2 className="s-h3">Your kit is reserved</h2>
        <p className="s-body">
          We&apos;ll email <strong>{form.email}</strong> with shipping details when the next batch is ready.
        </p>
        <Link href="/" className="s-link">Back to home</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="s-form">
      <label>
        Full name
        <input required autoComplete="name" value={form.name} onChange={set("name")} />
      </label>
      <label>
        Email
        <input required type="email" autoComplete="email" value={form.email} onChange={set("email")} />
      </label>
      <div className="s-form-pair">
        <label>
          Farm size
          <select value={form.farm_size} onChange={set("farm_size")}>
            <option value="">Choose one</option>
            <option>Under 1 acre</option>
            <option>1–5 acres</option>
            <option>5–20 acres</option>
            <option>20–50 acres</option>
            <option>50+ acres</option>
          </select>
        </label>
        <label>
          State or country
          <input value={form.location} onChange={set("location")} />
        </label>
      </div>
      <label>
        What do you grow, or what do you want to ask? (optional)
        <textarea rows={4} value={form.message} onChange={set("message")} />
      </label>
      {error && <p className="s-form-error" role="alert">{error}</p>}
      <button type="submit" disabled={loading} className="s-btn">
        {loading ? "Reserving…" : "Reserve a kit"}
      </button>
    </form>
  );
}
