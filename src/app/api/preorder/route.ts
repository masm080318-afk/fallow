import { after, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { emailReservation, type Reservation } from "@/lib/email/reservation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const clean = (value: unknown, max: number): string | null =>
  typeof value === "string" && value.trim() ? value.trim().slice(0, max) : null;

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const name = clean(body?.name, 120);
  const email = clean(body?.email, 200)?.toLowerCase() ?? null;
  if (!name || !email || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "A name and a valid email are required" }, { status: 400 });
  }

  const reservation: Reservation = {
    name,
    email,
    farm_size: clean(body.farm_size, 60),
    location: clean(body.location, 120),
    message: clean(body.message, 4000),
  };

  const { error } = await createServiceClient().from("preorders").insert(reservation);
  if (error) {
    console.error("preorder insert failed:", error.message);
    return NextResponse.json({ error: "Could not save the reservation" }, { status: 500 });
  }

  // Runs after the response, so a slow or broken email never costs us a reservation.
  after(async () => {
    try {
      await emailReservation(reservation);
    } catch (e) {
      console.error("reservation email failed:", e);
    }
  });

  return NextResponse.json({ ok: true });
}
