"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, LoaderCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { registrationSchema } from "@/lib/validation";

type FormInput = z.input<typeof registrationSchema>;
type FormOutput = z.output<typeof registrationSchema>;

export function RegistrationForm({ eventId, eventSlug, registrationOpen }: { eventId: string; eventSlug: string; registrationOpen: boolean }) {
  const { register, handleSubmit, formState: { errors, isSubmitting }, setError } = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(registrationSchema),
    defaultValues: { eventId, numberAttending: 1, consent: false, phone: "", organization: "", notes: "", company: "" },
  });
  const [reference, setReference] = React.useState<string | null>(null);

  async function onSubmit(values: FormOutput) {
    const response = await fetch(`/api/events/${eventSlug}/register`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
    const result = (await response.json()) as { reference?: string; error?: string };
    if (!response.ok) { setError("root", { message: result.error ?? "Registration could not be completed." }); return; }
    setReference(result.reference ?? "WDM-CONFIRMED");
  }

  if (!registrationOpen) return <div className="rounded-[1.25rem] border border-line bg-card p-7 text-center"><h2 className="font-display text-3xl font-semibold">Registration is closed</h2><p className="mt-2 text-sm leading-6 text-muted">Contact the WDM events team if you need help with an existing registration.</p></div>;
  if (reference) return <div className="rounded-[1.25rem] border border-line bg-card p-8 text-center"><CheckCircle2 className="mx-auto text-gold" size={38}/><h2 className="mt-4 font-display text-4xl font-semibold">You’re registered.</h2><p className="mt-3 text-sm leading-7 text-muted">We have saved your place. A confirmation email will follow if email delivery is configured.</p><p className="mx-auto mt-5 w-max rounded-full bg-soft px-4 py-2 text-xs font-bold tracking-wider">REFERENCE {reference}</p></div>;
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="rounded-[1.25rem] border border-line bg-card p-5 sm:p-7" noValidate>
      <input type="hidden" {...register("eventId")}/><input className="honeypot" tabIndex={-1} autoComplete="off" aria-hidden="true" {...register("company")}/>
      <h2 className="font-display text-3xl font-semibold">Reserve your place</h2><p className="mt-2 text-sm leading-6 text-muted">Complete the form below. Fields marked * are required.</p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <Field label="Full name *" error={errors.fullName?.message}><input className="form-control" autoComplete="name" {...register("fullName")}/></Field>
        <Field label="Email address *" error={errors.email?.message}><input className="form-control" type="email" autoComplete="email" {...register("email")}/></Field>
        <Field label="Phone" error={errors.phone?.message}><input className="form-control" type="tel" autoComplete="tel" {...register("phone")}/></Field>
        <Field label="Church / organisation" error={errors.organization?.message}><input className="form-control" autoComplete="organization" {...register("organization")}/></Field>
        <Field label="City *" error={errors.city?.message}><input className="form-control" autoComplete="address-level2" {...register("city")}/></Field>
        <Field label="Country *" error={errors.country?.message}><input className="form-control" autoComplete="country-name" {...register("country")}/></Field>
        <Field label="Number attending *" error={errors.numberAttending?.message}><input className="form-control" type="number" min={1} max={10} {...register("numberAttending")}/></Field>
      </div>
      <div className="mt-5"><Field label="Optional notes" error={errors.notes?.message}><textarea className="form-control" rows={3} {...register("notes")}/></Field></div>
      <label className="mt-5 flex items-start gap-3 text-xs leading-5 text-muted"><input type="checkbox" className="mt-1 size-4 accent-[var(--olive)]" {...register("consent")}/><span>I consent to WDM storing these details for this event and contacting me about my registration. *</span></label>{errors.consent && <p className="form-error">{errors.consent.message}</p>}
      {errors.root && <p className="mt-4 rounded-lg bg-red-100 p-3 text-sm text-red-800" role="alert">{errors.root.message}</p>}
      <button className="btn-primary mt-6 w-full" type="submit" disabled={isSubmitting}>{isSubmitting && <LoaderCircle className="animate-spin" size={17}/>} {isSubmitting ? "Registering…" : "Complete registration"}</button>
    </form>
  );
}

import React from "react";
function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) { return <label><span className="form-label">{label}</span>{children}{error && <span className="form-error" role="alert">{error}</span>}</label>; }
