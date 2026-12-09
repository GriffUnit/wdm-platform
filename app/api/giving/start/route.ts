import { randomUUID } from "node:crypto";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { rateLimit, requestKey } from "@/lib/rate-limit";
import { gateway } from "@/lib/giving";
import { z } from "zod";
const fields = z.object({
  email: z.email().max(254),
  pesewas: z.number().int().min(100).max(100000000),
  method: z.enum(["momo", "bank"]),
});
export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin)
    return new Response(null, { status: 403 });
  if (!rateLimit(requestKey(request, "giving"), 6, 60000).allowed)
    return Response.json(
      { error: "Please wait a minute before trying again." },
      { status: 429 },
    );
  const parsed = fields.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return Response.json(
      {
        error: "Enter a valid email and a gift between GH₵1 and GH₵1,000,000.",
      },
      { status: 400 },
    );
  const db = createSupabaseAdminClient(),
    site = process.env.NEXT_PUBLIC_SITE_URL;
  if (!db || !process.env.FLW_SECRET_KEY || !site)
    return Response.json(
      {
        error:
          "Online giving has not been activated yet. No payment was taken.",
      },
      { status: 503 },
    );
  const { email, pesewas, method } = parsed.data,
    ref = randomUUID(),
    amount = (pesewas / 100).toFixed(2);
  const { error } = await db.from("wdm_gifts").insert({ ref, pesewas, method });
  if (error)
    return Response.json(
      { error: "Giving is temporarily unavailable. No payment was initiated." },
      { status: 503 },
    );
  try {
    if (method === "bank") {
      const result = await gateway("charges?type=bank_transfer", {
        tx_ref: ref,
        amount,
        currency: "GHS",
        email,
      });
      const a = result.meta?.authorization;
      if (
        result.status !== "success" ||
        !a?.transfer_account ||
        !a?.transfer_bank ||
        !(Number(a.transfer_amount) > 0)
      )
        throw Error();
      return Response.json(
        {
          ref,
          bank: a.transfer_bank,
          account: a.transfer_account,
          amount: a.transfer_amount,
          expires: a.account_expiration,
        },
        { headers: { "Cache-Control": "no-store" } },
      );
    }
    const result = await gateway("payments", {
      tx_ref: ref,
      amount,
      currency: "GHS",
      payment_options: "mobilemoneyghana",
      redirect_url: new URL("/donate/result?ref=" + ref, site).href,
      customer: { email },
      customizations: {
        title: "Word Discipleship Movement",
        description: "One-time ministry gift",
      },
    });
    const url = new URL(result.data?.link);
    if (
      result.status !== "success" ||
      url.origin !== "https://checkout.flutterwave.com"
    )
      throw Error();
    return Response.json({ url: url.href });
  } catch {
    return Response.json(
      {
        error:
          "We could not start this payment. Please try again later or contact WDM.",
      },
      { status: 502 },
    );
  }
}
