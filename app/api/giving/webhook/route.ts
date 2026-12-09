import { createHmac, timingSafeEqual } from "node:crypto";
import { verifyGift, validRef } from "@/lib/giving";
function equal(a: string, b: string) {
  const x = Buffer.from(a),
    y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
export async function POST(req: Request) {
  const secret = process.env.FLW_WEBHOOK_SECRET;
  if (!secret) return new Response(null, { status: 503 });
  const raw = await req.text(),
    sig = req.headers.get("flutterwave-signature");
  if (
    !(sig
      ? equal(sig, createHmac("sha256", secret).update(raw).digest("base64"))
      : equal(req.headers.get("verif-hash") || "", secret))
  )
    return new Response(null, { status: 401 });
  let event;
  try {
    event = JSON.parse(raw);
  } catch {
    return new Response(null, { status: 400 });
  }
  const ref = event?.data?.tx_ref;
  if (typeof ref !== "string" || !validRef(ref))
    return new Response(null, { status: 200 });
  try {
    const state = await verifyGift(ref);
    return new Response(null, { status: state === "pending" ? 503 : 200 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
