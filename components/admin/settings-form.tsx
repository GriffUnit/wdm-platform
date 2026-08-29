"use client";

import { LoaderCircle, Save } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { siteConfig } from "@/lib/site";

export function SettingsForm() {
  const [loading, setLoading] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    const response = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))),
    });
    const result = await response.json() as { error?: string };
    setLoading(false);
    if (response.ok) toast.success("Settings saved.");
    else toast.error(result.error ?? "Settings could not be saved.");
  }
  return <form onSubmit={submit} className="grid gap-6">
    <section className="rounded-[1.2rem] border border-line bg-card p-6"><h2 className="font-display text-3xl font-semibold">Organisation</h2><div className="mt-6 grid gap-5 sm:grid-cols-2"><label><span className="form-label">Site name</span><input className="form-control" name="site_name" defaultValue={siteConfig.fullName}/></label><label><span className="form-label">Tagline</span><input className="form-control" name="tagline" defaultValue={siteConfig.tagline}/></label><label className="sm:col-span-2"><span className="form-label">Mission summary</span><textarea className="form-control" name="description" rows={3} defaultValue={siteConfig.description}/></label></div></section>
    <section className="rounded-[1.2rem] border border-line bg-card p-6"><h2 className="font-display text-3xl font-semibold">Contact & social</h2><div className="mt-6 grid gap-5 sm:grid-cols-2"><label><span className="form-label">Public email</span><input className="form-control" name="contact_email" type="email" defaultValue={siteConfig.email}/></label><label><span className="form-label">Phone</span><input className="form-control" name="phone" defaultValue={siteConfig.phone}/></label><label><span className="form-label">Instagram URL</span><input className="form-control" name="instagram_url" defaultValue=""/></label><label><span className="form-label">YouTube URL</span><input className="form-control" name="youtube_url" defaultValue=""/></label></div></section>
    <section className="rounded-[1.2rem] border border-line bg-card p-6"><h2 className="font-display text-3xl font-semibold">Publishing defaults</h2><div className="mt-6 grid gap-5 sm:grid-cols-2"><label className="flex items-center gap-3 text-sm font-bold"><input type="checkbox" name="comments_default" defaultChecked className="size-4 accent-[var(--olive)]"/>Enable comments on new teachings</label><label className="flex items-center gap-3 text-sm font-bold"><input type="checkbox" name="moderate_comments" defaultChecked className="size-4 accent-[var(--olive)]"/>Moderate member comments</label><label><span className="form-label">Default SEO title suffix</span><input className="form-control" name="seo_suffix" defaultValue="| WDM"/></label><label><span className="form-label">Registration reply-to email</span><input className="form-control" name="event_reply_to" type="email" defaultValue="events@wdm.org"/></label></div></section>
    <button className="btn-primary justify-self-start" disabled={loading}>{loading?<LoaderCircle className="animate-spin" size={16}/>:<Save size={16}/>}Save settings</button>
  </form>;
}
