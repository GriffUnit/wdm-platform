"use client";

import { Check, HeartHandshake, Info, LockKeyhole } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const amounts = [25, 50, 100, 250];

export function DonationPanel() {
  const [frequency, setFrequency] = useState<"one-time" | "monthly">("monthly");
  const [amount, setAmount] = useState<number | "custom">(50);

  return (
    <div className="giving-panel rounded-[1.5rem] border border-line bg-card p-5 shadow-[0_28px_80px_rgba(4,36,76,.13)] sm:p-7">
      <div className="flex items-center gap-3 border-b border-line pb-5"><span className="grid size-11 place-items-center rounded-xl bg-blue-pale text-gold"><HeartHandshake size={21}/></span><div><p className="font-display text-2xl font-semibold">Choose your gift</p><p className="text-xs text-muted">Giving checkout is not connected yet.</p></div></div>

      <div className="mt-6 grid grid-cols-2 rounded-xl bg-soft p-1" role="group" aria-label="Giving frequency">
        {(["one-time", "monthly"] as const).map((option) => <button key={option} type="button" aria-pressed={frequency === option} onClick={() => setFrequency(option)} className={cn("min-h-11 rounded-lg px-3 text-sm font-bold capitalize transition", frequency === option ? "bg-card text-gold shadow-sm" : "text-muted hover:text-foreground")}>{option === "one-time" ? "One-time" : "Monthly"}</button>)}
      </div>

      <fieldset className="mt-6"><legend className="form-label">Gift amount</legend><div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{amounts.map((value) => <button key={value} type="button" aria-pressed={amount === value} onClick={() => setAmount(value)} className={cn("relative min-h-12 rounded-xl border text-sm font-extrabold transition", amount === value ? "border-gold bg-blue-pale text-gold" : "border-line bg-background hover:border-gold")}><span aria-hidden>$</span>{value}{amount === value && <Check className="absolute right-2 top-2" size={12}/>}</button>)}</div></fieldset>

      <label className="mt-4 block"><span className="form-label">Custom amount</span><span className="relative block"><span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-muted">$</span><input inputMode="decimal" min="1" aria-label="Custom gift amount" onFocus={() => setAmount("custom")} className={cn("form-control min-h-12 pl-8", amount === "custom" && "border-gold")} placeholder="Enter amount"/></span></label>

      <label className="mt-4 block"><span className="form-label">Where should this gift help?</span><select className="form-control min-h-12" defaultValue="where-needed"><option value="where-needed">Where it is needed most</option><option value="teaching">Teaching & media</option><option value="outreach">Outreach & discipleship</option><option value="events">Gatherings & events</option></select></label>

      <button type="button" className="btn-primary mt-6 w-full" disabled aria-describedby="giving-note"><LockKeyhole size={16}/>Giving checkout coming soon</button>
      <p id="giving-note" className="mt-3 flex items-start gap-2 rounded-lg bg-blue-pale p-3 text-xs leading-5 text-muted"><Info className="mt-0.5 shrink-0 text-gold" size={14}/>This page is a design preview. No payment details are collected or processed at this stage.</p>
    </div>
  );
}
