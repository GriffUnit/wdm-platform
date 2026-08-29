"use client";

import { LoaderCircle, LogOut, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export function AccountProfile({ name, email, avatarUrl }: { name:string; email:string; avatarUrl?:string }) {
  const router=useRouter();
  const[loading,setLoading]=useState(false);
  async function submit(event:React.FormEvent<HTMLFormElement>){event.preventDefault();setLoading(true);const response=await fetch("/api/account",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.fromEntries(new FormData(event.currentTarget)))});const result=await response.json() as {error?:string};setLoading(false);if(!response.ok)return toast.error(result.error??"Profile could not be updated.");toast.success("Profile updated.");}
  async function logout(){const client=createSupabaseBrowserClient();await client?.auth.signOut();router.push("/");router.refresh();}
  return <form onSubmit={submit} className="rounded-[1.25rem] border border-line bg-card p-6"><h2 className="font-display text-3xl font-semibold">Profile</h2><div className="mt-6 grid gap-5"><label><span className="form-label">Display name</span><input className="form-control" name="displayName" defaultValue={name} required minLength={2}/></label><label><span className="form-label">Email address</span><input className="form-control opacity-70" value={email} disabled/></label><label><span className="form-label">Avatar URL</span><input className="form-control" name="avatarUrl" defaultValue={avatarUrl} type="url" placeholder="https://…"/></label></div><div className="mt-6 flex flex-wrap gap-3"><button className="btn-primary" disabled={loading}>{loading?<LoaderCircle className="animate-spin" size={16}/>:<Save size={16}/>}Save profile</button><button type="button" className="btn-secondary" onClick={logout}><LogOut size={16}/>Log out</button></div></form>;
}
