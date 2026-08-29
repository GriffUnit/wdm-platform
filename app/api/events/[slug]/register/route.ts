import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { rateLimit, requestKey } from "@/lib/rate-limit";
import { sanitizePlainText } from "@/lib/sanitize";
import { registrationSchema } from "@/lib/validation";

export async function POST(request: Request, context: RouteContext<"/api/events/[slug]/register">) {
  const { slug } = await context.params;
  const limit = rateLimit(requestKey(request, `register:${slug}`), 4, 10 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Please wait before submitting another registration." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  const parsed = registrationSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Check your registration details." },
      { status: 400 },
    );
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Event registration storage is not configured yet." }, { status: 503 });
  }

  const { data: event, error: eventError } = await supabase
    .from("events")
    .select("id,title")
    .eq("id", parsed.data.eventId)
    .eq("slug", slug)
    .maybeSingle();
  if (eventError || !event) {
    return NextResponse.json({ error: "This event could not be found." }, { status: 404 });
  }

  const clean = {
    fullName: sanitizePlainText(parsed.data.fullName),
    phone: sanitizePlainText(parsed.data.phone),
    organization: sanitizePlainText(parsed.data.organization),
    city: sanitizePlainText(parsed.data.city),
    country: sanitizePlainText(parsed.data.country),
    notes: sanitizePlainText(parsed.data.notes),
  };
  const reference = `WDM-${randomUUID().split("-")[0].toUpperCase()}`;
  const { error } = await supabase.rpc("register_for_event", {
    p_event_id: event.id,
    p_reference: reference,
    p_full_name: clean.fullName,
    p_email: parsed.data.email.toLowerCase(),
    p_phone: clean.phone,
    p_organization: clean.organization,
    p_city: clean.city,
    p_country: clean.country,
    p_number_attending: parsed.data.numberAttending,
    p_notes: clean.notes,
    p_consent: true,
  });

  if (error?.code === "23505") {
    return NextResponse.json(
      { error: "This email is already registered for the event. Contact us if you need to change it." },
      { status: 409 },
    );
  }
  if (error?.message.includes("closed")) {
    return NextResponse.json({ error: "Registration for this event is closed." }, { status: 409 });
  }
  if (error?.message.includes("capacity")) {
    return NextResponse.json({ error: "There are not enough spaces remaining for this registration." }, { status: 409 });
  }
  if (error) return NextResponse.json({ error: "Your registration could not be saved." }, { status: 500 });

  if (process.env.RESEND_API_KEY) {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error: emailError } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL ?? "WDM <onboarding@resend.dev>",
      to: parsed.data.email,
      subject: `Registration confirmed — ${event.title}`,
      html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto"><h1>You're registered.</h1><p>Hello ${clean.fullName},</p><p>Your place for <strong>${event.title}</strong> has been saved.</p><p>Confirmation reference: <strong>${reference}</strong></p><p>WDM — Word Discipleship Movement</p></div>`,
    });
    if (emailError) console.error("Registration email failed", emailError.message);
  } else if (process.env.NODE_ENV === "development") {
    console.info(`[WDM] Registration ${reference} stored; Resend is not configured.`);
  }

  return NextResponse.json({ reference }, { status: 201 });
}
