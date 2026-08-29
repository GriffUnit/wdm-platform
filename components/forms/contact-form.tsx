"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, LoaderCircle, Send } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { contactSchema } from "@/lib/validation";

type ContactInput = z.input<typeof contactSchema>;
type ContactValues = z.output<typeof contactSchema>;
export function ContactForm() {
  const [complete, setComplete] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting }, setError } = useForm<ContactInput, unknown, ContactValues>({ resolver: zodResolver(contactSchema), defaultValues: { name: "", email: "", phone: "", subject: "", message: "", company: "" } });
  async function submit(values: ContactValues) { const response = await fetch("/api/contact", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(values) }); const result = await response.json() as { error?:string }; if (!response.ok) return setError("root", { message: result.error ?? "Message could not be sent." }); setComplete(true); }
  if (complete) return <div className="rounded-[1.5rem] border border-line bg-card p-10 text-center"><CheckCircle2 className="mx-auto text-gold" size={38}/><h2 className="mt-4 font-display text-4xl font-semibold">Message received.</h2><p className="mt-3 text-sm leading-7 text-muted">Thank you for writing. A member of the WDM team will respond as soon as possible.</p></div>;
  return <form onSubmit={handleSubmit(submit)} className="grid gap-5 rounded-[1.5rem] border border-line bg-card p-5 sm:p-8" noValidate><input {...register("company")} className="honeypot" tabIndex={-1} autoComplete="off" aria-hidden="true"/><div className="grid gap-5 sm:grid-cols-2"><Field label="Name *" error={errors.name?.message}><input className="form-control" autoComplete="name" {...register("name")}/></Field><Field label="Email *" error={errors.email?.message}><input className="form-control" type="email" autoComplete="email" {...register("email")}/></Field><Field label="Phone" error={errors.phone?.message}><input className="form-control" type="tel" autoComplete="tel" {...register("phone")}/></Field><Field label="Subject *" error={errors.subject?.message}><input className="form-control" {...register("subject")}/></Field></div><Field label="How can we help? *" error={errors.message?.message}><textarea className="form-control" rows={7} {...register("message")}/></Field>{errors.root && <p className="rounded-lg bg-red-100 p-3 text-sm text-red-800" role="alert">{errors.root.message}</p>}<button className="btn-primary justify-self-start" disabled={isSubmitting}>{isSubmitting ? <LoaderCircle className="animate-spin" size={17}/> : <Send size={17}/>} {isSubmitting ? "Sending…" : "Send message"}</button></form>;
}
function Field({ label, error, children }: { label:string; error?:string; children:React.ReactNode }) { return <label><span className="form-label">{label}</span>{children}{error && <span className="form-error" role="alert">{error}</span>}</label>; }
