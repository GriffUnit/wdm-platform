"use client";

import { ArrowRight, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export function NewsletterForm({ compact = false }: { compact?: boolean }) {
  const [loading, setLoading] = useState(false);
  const [complete, setComplete] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(form)),
    });
    const result = (await response.json()) as { message?: string; error?: string };
    setLoading(false);
    if (!response.ok) return toast.error(result.error ?? "We could not add you just now.");
    setComplete(true);
    toast.success(result.message ?? "Welcome to WDM.");
  }

  if (complete) return <p className="flex min-h-12 items-center text-sm font-semibold">Thank you. Watch your inbox for the next WDM letter.</p>;
  return (
    <form onSubmit={submit} className={compact ? "newsletter-form newsletter-form--compact" : "newsletter-form"}>
      <label className="sr-only" htmlFor={`newsletter-name-${compact}`}>First name</label>
      {!compact && <input id={`newsletter-name-${compact}`} name="firstName" autoComplete="given-name" placeholder="First name" />}
      <label className="sr-only" htmlFor={`newsletter-email-${compact}`}>Email address</label>
      <input id={`newsletter-email-${compact}`} name="email" type="email" autoComplete="email" placeholder="Email address" required />
      <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="honeypot" />
      <button type="submit" disabled={loading} aria-label="Join the WDM newsletter">
        {loading ? <LoaderCircle className="animate-spin" size={18} /> : <ArrowRight size={18} />}
      </button>
    </form>
  );
}
