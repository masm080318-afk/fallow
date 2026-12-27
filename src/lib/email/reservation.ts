// Emails the owner when somebody reserves a kit. Uses Resend's HTTP API directly,
// so there is no extra package to keep updated.
//
// Env vars (set in Vercel):
//   RESEND_API_KEY   key from resend.com
//   ALERT_EMAIL      where reservation alerts go
//   ALERT_FROM       optional; needs a domain verified in Resend

export interface Reservation {
  name: string;
  email: string;
  farm_size: string | null;
  location: string | null;
  message: string | null;
}

const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

export async function emailReservation(r: Reservation): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.ALERT_EMAIL;
  if (!key || !to) {
    console.warn("Reservation saved, but no alert sent: RESEND_API_KEY or ALERT_EMAIL is not set.");
    return;
  }

  const text = [
    `${oneLine(r.name)} just reserved a Soilify kit.`,
    "",
    `Email: ${r.email}`,
    `Farm size: ${r.farm_size ?? "not given"}`,
    `Location: ${r.location ?? "not given"}`,
    "",
    "What they wrote:",
    r.message ?? "Nothing.",
    "",
    "Reply to this email to answer them directly.",
  ].join("\n");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.ALERT_FROM ?? "Soilify Labs <onboarding@resend.dev>",
      to: [to],
      reply_to: r.email,
      subject: oneLine(`New kit reservation from ${r.name}`).slice(0, 150),
      text,
    }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!res.ok) {
    throw new Error(`Resend returned ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }
}
