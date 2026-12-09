import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
export const validRef = (r: string) =>
  /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(
    r,
  );
export async function gateway(path: string, payload?: unknown) {
  const key = process.env.FLW_SECRET_KEY;
  if (!key) throw Error("Giving is not connected.");
  const res = await fetch("https://api.flutterwave.com/v3/" + path, {
    method: payload ? "POST" : "GET",
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
    },
    body: payload ? JSON.stringify(payload) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw Error("Payment provider unavailable.");
  return res.json();
}
export async function verifyGift(ref: string) {
  if (!validRef(ref)) return "unknown";
  const db = createSupabaseAdminClient();
  if (!db) throw Error("Giving unavailable.");
  const { data: gift, error } = await db
    .from("wdm_gifts")
    .select("pesewas,verified_at")
    .eq("ref", ref)
    .maybeSingle();
  if (error) throw Error("Giving unavailable.");
  if (!gift) return "unknown";
  if (gift.verified_at) return "paid";
  const v = (
    await gateway(
      "transactions/verify_by_reference?tx_ref=" + encodeURIComponent(ref),
    )
  ).data;
  if (!v || v.tx_ref !== ref) return "pending";
  if (v.status === "failed" || v.status === "cancelled") return "unsuccessful";
  if (
    v.status !== "successful" ||
    v.currency !== "GHS" ||
    Math.round(Number(v.amount) * 100) !== Number(gift.pesewas) ||
    !v.id
  )
    return "pending";
  const saved = await db
    .from("wdm_gifts")
    .update({
      verified_at: new Date().toISOString(),
      provider_id: String(v.id),
    })
    .eq("ref", ref)
    .is("verified_at", null);
  if (saved.error) throw Error("Verification could not be recorded.");
  return "paid";
}
