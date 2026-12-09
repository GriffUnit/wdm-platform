import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { rateLimit, requestKey } from "@/lib/rate-limit";
import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
export async function POST(req: Request) {
  if (req.headers.get("origin") !== new URL(req.url).origin)
    return new Response(null, { status: 403 });
  if (!rateLimit(requestKey(req, "studio-visits"), 100, 60000).allowed)
    return new Response(null, { status: 429 });
  const db = createSupabaseAdminClient();
  if (!db) return new Response(null, { status: 503 });
  const raw = await req.text();
  if (raw.length > 1024) return new Response(null, { status: 400 });
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return new Response(null, { status: 400 });
  }
  const { id, path, seconds } = body || {};
  if (
    typeof id !== "string" ||
    !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(
      id,
    ) ||
    typeof path !== "string" ||
    path.length > 220 ||
    !/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/.test(path) ||
    !Number.isInteger(seconds) ||
    seconds < 0 ||
    seconds > 14400
  )
    return new Response(null, { status: 400 });
  const jar = await cookies();
  let visitor = jar.get("wdm-reader")?.value;
  if (!visitor || !/^[a-f0-9-]{36}$/i.test(visitor)) {
    if (seconds) return new Response(null, { status: 204 });
    visitor = randomUUID();
    jar.set("wdm-reader", visitor, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 2592000,
    });
  }
  const country = (req.headers.get("x-vercel-ip-country") || "").toUpperCase();
  let city = "Unknown";
  try {
    city = decodeURIComponent(
      req.headers.get("x-vercel-ip-city") || "Unknown",
    ).slice(0, 100);
  } catch {}
  const result = seconds
    ? await db
        .from("studio_visits")
        .update({ seconds })
        .eq("id", id)
        .eq("visitor", visitor)
        .eq("path", path)
        .lt("seconds", seconds)
        .gte(
          "created_at",
          new Date(Date.now() - (seconds + 5) * 1000 - 86400000).toISOString(),
        )
    : await db
        .from("studio_visits")
        .upsert(
          {
            id,
            visitor,
            path,
            country: /^[A-Z]{2}$/.test(country) ? country : "Unknown",
            city,
          },
          { onConflict: "id", ignoreDuplicates: true },
        );
  return new Response(null, { status: result.error ? 503 : 204 });
}
