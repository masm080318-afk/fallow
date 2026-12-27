import { createClient, createServiceClient } from "@/lib/supabase/server";
import AIDiagnosisCard from "@/components/dashboard/AIDiagnosisCard";
import PWAPrompt from "@/components/PWAPrompt";
import DashboardLive from "@/components/dashboard/DashboardLive";
import WelcomeTour from "@/components/dashboard/WelcomeTour";
import type { SensorItem } from "@/components/dashboard/SensorPanel";
import type { SensorNode, Diagnosis, Farm } from "@/types";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

async function getActiveFarm(svc: ReturnType<typeof createServiceClient>, userId: string) {
  // Owned farm — primary path, must always work
  const { data: owned, error } = await svc.from("farms").select("*").eq("user_id", userId).maybeSingle();
  if (error) console.error("farm lookup error:", error.message);
  if (owned) return owned as Farm;

  // Shared farm via farm_members (two queries — nested selects can silently fail)
  try {
    const { data: mem } = await svc
      .from("farm_members")
      .select("farm_id")
      .eq("user_id", userId)
      .limit(1)
      .maybeSingle();
    if (mem?.farm_id) {
      const { data: shared } = await svc
        .from("farms").select("*").eq("id", mem.farm_id).maybeSingle();
      if (shared) return shared as Farm;
    }
  } catch { /* farm_members table not yet created — safe to ignore */ }

  return null;
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const svc = createServiceClient();
  const farm = await getActiveFarm(svc, user.id);
  if (!farm) redirect("/onboarding");

  const { data: nodeRows } = await svc
    .from("sensor_nodes").select("*").eq("farm_id", farm.id).order("created_at", { ascending: true });
  const nodes = (nodeRows ?? []) as SensorNode[];

  // eslint-disable-next-line react-hooks/purity -- server component, rendered once per request
  const serverNow = Date.now();
  const dayAgo = new Date(serverNow - 86_400_000).toISOString();

  // Latest reading plus the last 24 hours, for each sensor on its own.
  const sensors: SensorItem[] = await Promise.all(
    nodes.map(async (n) => {
      const base = () => svc.from("readings").select("moisture_percent, created_at").eq("farm_id", farm.id).eq("node_id", n.node_id);
      const [{ data: last }, { data: day }] = await Promise.all([
        base().order("created_at", { ascending: false }).limit(1).maybeSingle(),
        base().gte("created_at", dayAgo).order("created_at", { ascending: true }).limit(1000),
      ]);
      return {
        id: n.id,
        name: n.name,
        node_id: n.node_id,
        moisture: (last?.moisture_percent as number) ?? null,
        created_at: (last?.created_at as string) ?? null,
        day: (day ?? []).map((r) => ({ t: new Date(r.created_at as string).getTime(), m: r.moisture_percent as number })),
      };
    })
  );

  const { data: latestDiagnosis } = await svc
    .from("diagnoses").select("*").eq("farm_id", farm.id)
    .order("created_at", { ascending: false }).limit(1).maybeSingle();

  return (
    <main>
      <WelcomeTour />
      <PWAPrompt />
      <DashboardLive sensors={sensors} farmId={farm.id} serverNow={serverNow}>
        <AIDiagnosisCard diagnosis={latestDiagnosis as Diagnosis | null} farmId={farm.id} />
      </DashboardLive>
    </main>
  );
}
